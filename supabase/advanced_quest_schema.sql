-- Advanced Quest System Schema Extensions
-- Add to existing database schema

-- Quest Reset Schedules Table
CREATE TABLE IF NOT EXISTS quest_reset_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reset_type VARCHAR(20) NOT NULL CHECK (reset_type IN ('daily', 'weekly', 'monthly', 'yearly')),
    reset_time TIME NOT NULL DEFAULT '00:00:00',
    timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
    auto_generate_quests BOOLEAN DEFAULT true,
    quest_generation_rules JSONB DEFAULT '{}',
    next_reset TIMESTAMPTZ NOT NULL,
    last_reset TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Custom Quest Templates Table (user-created templates)
CREATE TABLE IF NOT EXISTS custom_quest_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    template_name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL CHECK (difficulty_level IN ('easy', 'medium', 'hard', 'extreme')),
    title_template TEXT NOT NULL,
    description_template TEXT NOT NULL,
    stat_target VARCHAR(20),
    reward_points INTEGER DEFAULT 10,
    duration_minutes INTEGER,
    metadata JSONB DEFAULT '{}',
    is_public BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quest Completion History with detailed tracking
CREATE TABLE IF NOT EXISTS quest_completion_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quest_id UUID NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
    completed_at TIMESTAMPTZ NOT NULL,
    completion_time_minutes INTEGER,
    difficulty_rating INTEGER CHECK (difficulty_rating BETWEEN 1 AND 10),
    satisfaction_rating INTEGER CHECK (satisfaction_rating BETWEEN 1 AND 10),
    notes TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quest Performance Analytics
CREATE TABLE IF NOT EXISTS quest_performance_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    analysis_date DATE NOT NULL,
    quest_type VARCHAR(20) NOT NULL,
    total_quests INTEGER DEFAULT 0,
    completed_quests INTEGER DEFAULT 0,
    completion_rate DECIMAL(5,2) DEFAULT 0.0,
    average_difficulty DECIMAL(3,2) DEFAULT 0.0,
    average_satisfaction DECIMAL(3,2) DEFAULT 0.0,
    preferred_categories JSONB DEFAULT '[]',
    optimal_quest_times JSONB DEFAULT '[]',
    streak_count INTEGER DEFAULT 0,
    total_points_earned INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, analysis_date, quest_type)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_quest_reset_schedules_user_type ON quest_reset_schedules(user_id, reset_type);
CREATE INDEX IF NOT EXISTS idx_quest_reset_schedules_next_reset ON quest_reset_schedules(next_reset) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_custom_quest_templates_user_category ON custom_quest_templates(user_id, category);
CREATE INDEX IF NOT EXISTS idx_custom_quest_templates_public ON custom_quest_templates(is_public, rating DESC) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_quest_completion_history_user_date ON quest_completion_history(user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_quest_performance_analytics_user_date ON quest_performance_analytics(user_id, analysis_date DESC);

-- Update existing quests table to support advanced features
ALTER TABLE quests 
ADD COLUMN IF NOT EXISTS source VARCHAR(20) DEFAULT 'manual',
ADD COLUMN IF NOT EXISTS quest_type VARCHAR(20) DEFAULT 'daily',
ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES custom_quest_templates(id),
ADD COLUMN IF NOT EXISTS auto_generated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS generation_context JSONB DEFAULT '{}';

-- Update indexes for quests table
CREATE INDEX IF NOT EXISTS idx_quests_source_type ON quests(source, quest_type);
CREATE INDEX IF NOT EXISTS idx_quests_user_status_type ON quests(user_id, status, quest_type);
CREATE INDEX IF NOT EXISTS idx_quests_due_at ON quests(due_at) WHERE status = 'pending';

-- Row Level Security Policies
ALTER TABLE quest_reset_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_quest_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE quest_completion_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE quest_performance_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for quest_reset_schedules
CREATE POLICY "Users can view their own quest reset schedules"
    ON quest_reset_schedules FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can update their own quest reset schedules"
    ON quest_reset_schedules FOR UPDATE
    USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own quest reset schedules"
    ON quest_reset_schedules FOR INSERT
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own quest reset schedules"
    ON quest_reset_schedules FOR DELETE
    USING (user_id = auth.uid());

-- RLS Policies for custom_quest_templates
CREATE POLICY "Users can view their own templates and public templates"
    ON custom_quest_templates FOR SELECT
    USING (user_id = auth.uid() OR is_public = true);

CREATE POLICY "Users can manage their own quest templates"
    ON custom_quest_templates FOR ALL
    USING (user_id = auth.uid());

-- RLS Policies for quest_completion_history
CREATE POLICY "Users can view their own quest completion history"
    ON quest_completion_history FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own quest completion records"
    ON quest_completion_history FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- RLS Policies for quest_performance_analytics
CREATE POLICY "Users can view their own quest analytics"
    ON quest_performance_analytics FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "System can manage quest analytics"
    ON quest_performance_analytics FOR ALL
    USING (true); -- This will be managed by system/admin

-- Functions for automatic updates

-- Update quest performance analytics function
CREATE OR REPLACE FUNCTION update_quest_analytics()
RETURNS TRIGGER AS $$
BEGIN
    -- Update analytics when quest is completed
    IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
        INSERT INTO quest_performance_analytics (
            user_id, analysis_date, quest_type, completed_quests, total_points_earned
        ) 
        VALUES (
            NEW.user_id, CURRENT_DATE, 
            COALESCE(NEW.quest_type, 'daily'), 1, 
            COALESCE(NEW.reward_points, 0)
        )
        ON CONFLICT (user_id, analysis_date, quest_type) 
        DO UPDATE SET 
            completed_quests = quest_performance_analytics.completed_quests + 1,
            total_points_earned = quest_performance_analytics.total_points_earned + COALESCE(NEW.reward_points, 0),
            updated_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for quest analytics updates
DROP TRIGGER IF EXISTS trigger_update_quest_analytics ON quests;
CREATE TRIGGER trigger_update_quest_analytics
    AFTER UPDATE ON quests
    FOR EACH ROW
    EXECUTE FUNCTION update_quest_analytics();

-- Function to calculate completion rates
CREATE OR REPLACE FUNCTION calculate_quest_completion_rates()
RETURNS void AS $$
BEGIN
    -- Update completion rates for all users and quest types
    INSERT INTO quest_performance_analytics (
        user_id, analysis_date, quest_type, 
        total_quests, completed_quests, completion_rate
    )
    SELECT 
        q.user_id,
        CURRENT_DATE,
        COALESCE(q.quest_type, 'daily') as quest_type,
        COUNT(*) as total_quests,
        COUNT(CASE WHEN q.status = 'completed' THEN 1 END) as completed_quests,
        ROUND(
            (COUNT(CASE WHEN q.status = 'completed' THEN 1 END)::decimal / COUNT(*)::decimal) * 100, 2
        ) as completion_rate
    FROM quests q
    WHERE q.created_at >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY q.user_id, COALESCE(q.quest_type, 'daily')
    ON CONFLICT (user_id, analysis_date, quest_type)
    DO UPDATE SET
        total_quests = EXCLUDED.total_quests,
        completed_quests = EXCLUDED.completed_quests,
        completion_rate = EXCLUDED.completion_rate,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to auto-archive old quests
CREATE OR REPLACE FUNCTION archive_old_quests()
RETURNS INTEGER AS $$
DECLARE
    archived_count INTEGER;
BEGIN
    -- Archive quests older than 90 days
    UPDATE quests 
    SET status = 'archived'
    WHERE status IN ('pending', 'failed') 
    AND created_at < NOW() - INTERVAL '90 days';
    
    GET DIAGNOSTICS archived_count = ROW_COUNT;
    
    RETURN archived_count;
END;
$$ LANGUAGE plpgsql;

-- Sample data for testing
INSERT INTO quest_reset_schedules (user_id, reset_type, reset_time, timezone, next_reset) VALUES
((SELECT id FROM users LIMIT 1), 'daily', '00:00:00', 'UTC', NOW() + INTERVAL '1 day'),
((SELECT id FROM users LIMIT 1), 'weekly', '06:00:00', 'UTC', NOW() + INTERVAL '7 days'),
((SELECT id FROM users LIMIT 1), 'monthly', '08:00:00', 'UTC', NOW() + INTERVAL '1 month')
ON CONFLICT DO NOTHING;

-- Comments for documentation
COMMENT ON TABLE quest_reset_schedules IS 'Manages automatic quest generation and reset schedules for users';
COMMENT ON TABLE custom_quest_templates IS 'User-created and shared quest templates';
COMMENT ON TABLE quest_completion_history IS 'Detailed tracking of quest completions with user feedback';
COMMENT ON TABLE quest_performance_analytics IS 'Analytics and insights about user quest performance';

COMMENT ON FUNCTION update_quest_analytics() IS 'Automatically updates quest analytics when quests are completed';
COMMENT ON FUNCTION calculate_quest_completion_rates() IS 'Batch calculation of completion rates for analytics';
COMMENT ON FUNCTION archive_old_quests() IS 'Archives old pending/failed quests to keep the database clean';