-- AI System Database Extensions
-- Add these tables to support advanced AI features

-- AI Personality Profiles
CREATE TABLE IF NOT EXISTS public.ai_personality_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    personality_type TEXT NOT NULL,
    personality_data JSONB NOT NULL DEFAULT '{}',
    adaptation_level FLOAT NOT NULL DEFAULT 0.0,
    relationship_depth TEXT NOT NULL DEFAULT 'new_acquaintance',
    custom_phrases JSONB DEFAULT '[]',
    voice_settings JSONB DEFAULT '{"voice_type": "system", "speech_rate": 1.0, "pitch": 1.0}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User Behavior Profiles for ML
CREATE TABLE IF NOT EXISTS public.user_behavior_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    preferred_difficulty FLOAT NOT NULL DEFAULT 1.0,
    optimal_quest_times INTEGER[] DEFAULT '{}',
    motivation_triggers TEXT[] DEFAULT '{}',
    completion_patterns JSONB DEFAULT '{}',
    stress_indicators JSONB DEFAULT '{}',
    energy_levels JSONB DEFAULT '{}',
    personality_traits JSONB DEFAULT '{}',
    prediction_accuracy FLOAT DEFAULT 0.0,
    data_quality_score FLOAT DEFAULT 0.0,
    last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI Predictions and Recommendations
CREATE TABLE IF NOT EXISTS public.ai_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    quest_id UUID REFERENCES public.quests(id) ON DELETE CASCADE,
    prediction_type TEXT NOT NULL, -- 'success', 'timing', 'difficulty'
    predicted_value FLOAT NOT NULL,
    confidence_score FLOAT NOT NULL DEFAULT 0.5,
    actual_outcome FLOAT, -- Filled after quest completion
    prediction_accuracy FLOAT, -- Calculated after completion
    factors_considered JSONB DEFAULT '{}',
    recommendations JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Shadow Mascot System
CREATE TABLE IF NOT EXISTS public.shadow_mascots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    mascot_type TEXT NOT NULL, -- 'igris', 'iron', 'tank', 'beru', 'bellion'
    name TEXT NOT NULL,
    level INT NOT NULL DEFAULT 1,
    experience_points INT NOT NULL DEFAULT 0,
    personality_traits JSONB DEFAULT '{}',
    abilities JSONB DEFAULT '[]',
    appearance_config JSONB DEFAULT '{}',
    mood_state TEXT DEFAULT 'neutral', -- 'happy', 'proud', 'concerned', 'excited'
    last_interaction TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    unlock_conditions JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Advanced Quest Templates
CREATE TABLE IF NOT EXISTS public.quest_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category TEXT NOT NULL, -- 'daily', 'weekly', 'monthly', 'yearly', 'custom'
    template_name TEXT NOT NULL,
    description TEXT,
    base_difficulty INT DEFAULT 1,
    required_level INT DEFAULT 1,
    stat_targets TEXT[] DEFAULT '{}',
    reward_formula JSONB DEFAULT '{"base_points": 10, "multipliers": {}}',
    ai_generation_prompt TEXT,
    success_criteria JSONB DEFAULT '{}',
    unlock_conditions JSONB DEFAULT '{}',
    tags TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_by_user BOOLEAN DEFAULT false,
    usage_count INT DEFAULT 0,
    success_rate FLOAT DEFAULT 0.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Voice Assistant Interactions
CREATE TABLE IF NOT EXISTS public.voice_interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    interaction_type TEXT NOT NULL, -- 'command', 'query', 'conversation'
    user_input TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    intent_detected TEXT,
    confidence_score FLOAT DEFAULT 0.0,
    context_data JSONB DEFAULT '{}',
    response_time_ms INT,
    user_satisfaction FLOAT, -- 1-5 rating if provided
    follow_up_action TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enhanced User Onboarding Data
CREATE TABLE IF NOT EXISTS public.user_onboarding_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    full_name TEXT,
    age_range TEXT, -- '18-24', '25-34', etc.
    fitness_level TEXT, -- 'beginner', 'intermediate', 'advanced'
    primary_goals TEXT[] DEFAULT '{}',
    motivation_style TEXT, -- 'challenging', 'supportive', 'systematic', 'gamified'
    preferred_communication TEXT, -- 'formal', 'casual', 'anime_style'
    daily_schedule JSONB DEFAULT '{}', -- Time blocks for activities
    stress_management_preferences JSONB DEFAULT '{}',
    health_conditions TEXT[],
    interests TEXT[] DEFAULT '{}',
    solo_leveling_knowledge TEXT, -- 'none', 'basic', 'fan', 'expert'
    device_permissions JSONB DEFAULT '{}',
    ai_interaction_preferences JSONB DEFAULT '{}',
    onboarding_completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Logout Protection System
CREATE TABLE IF NOT EXISTS public.logout_restrictions (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    restriction_type TEXT NOT NULL, -- 'active_quest', 'streak_risk', 'ai_recommendation'
    restriction_reason TEXT NOT NULL,
    can_override BOOLEAN DEFAULT false,
    override_conditions JSONB DEFAULT '{}',
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI Learning and Adaptation
CREATE TABLE IF NOT EXISTS public.ai_learning_data (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    learning_type TEXT NOT NULL, -- 'success_pattern', 'failure_pattern', 'preference_shift'
    input_data JSONB NOT NULL,
    learning_outcome JSONB NOT NULL,
    confidence_improvement FLOAT DEFAULT 0.0,
    model_version TEXT,
    validation_score FLOAT,
    applied_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Daily/Weekly/Monthly Reset Tracking
CREATE TABLE IF NOT EXISTS public.quest_reset_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    reset_type TEXT NOT NULL, -- 'daily', 'weekly', 'monthly', 'yearly'
    reset_time TIME NOT NULL DEFAULT '00:00:00',
    timezone TEXT NOT NULL DEFAULT 'UTC',
    custom_schedule JSONB DEFAULT '{}', -- For complex scheduling
    last_reset TIMESTAMPTZ,
    next_reset TIMESTAMPTZ,
    auto_generate_quests BOOLEAN DEFAULT true,
    quest_generation_rules JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enhanced Stats Tracking
ALTER TABLE public.stats ADD COLUMN IF NOT EXISTS detailed_breakdown JSONB DEFAULT '{}';
ALTER TABLE public.stats ADD COLUMN IF NOT EXISTS weekly_progress JSONB DEFAULT '{}';
ALTER TABLE public.stats ADD COLUMN IF NOT EXISTS monthly_progress JSONB DEFAULT '{}';
ALTER TABLE public.stats ADD COLUMN IF NOT EXISTS yearly_progress JSONB DEFAULT '{}';
ALTER TABLE public.stats ADD COLUMN IF NOT EXISTS ai_insights JSONB DEFAULT '{}';
ALTER TABLE public.stats ADD COLUMN IF NOT EXISTS next_milestone JSONB DEFAULT '{}';
ALTER TABLE public.stats ADD COLUMN IF NOT EXISTS performance_trends JSONB DEFAULT '{}';

-- Enhanced User Table Extensions
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS ai_personality_set BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS voice_assistant_enabled BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS smart_notifications BOOLEAN DEFAULT true;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS adaptive_difficulty BOOLEAN DEFAULT true;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS logout_protection_enabled BOOLEAN DEFAULT true;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS shadow_mascot_unlocked BOOLEAN DEFAULT false;

-- Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_ai_personality_profiles_user_id ON public.ai_personality_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_behavior_profiles_user_id ON public.user_behavior_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_predictions_user_id ON public.ai_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_predictions_quest_id ON public.ai_predictions(quest_id);
CREATE INDEX IF NOT EXISTS idx_shadow_mascots_user_id ON public.shadow_mascots(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_interactions_user_id ON public.voice_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_interactions_created_at ON public.voice_interactions(created_at);
CREATE INDEX IF NOT EXISTS idx_quest_templates_category ON public.quest_templates(category);
CREATE INDEX IF NOT EXISTS idx_ai_learning_data_user_id ON public.ai_learning_data(user_id);
CREATE INDEX IF NOT EXISTS idx_quest_reset_schedules_user_id ON public.quest_reset_schedules(user_id);
CREATE INDEX IF NOT EXISTS idx_quest_reset_schedules_next_reset ON public.quest_reset_schedules(next_reset);

-- Row Level Security
ALTER TABLE public.ai_personality_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_behavior_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shadow_mascots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_onboarding_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logout_restrictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_learning_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quest_reset_schedules ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage own AI profiles" ON public.ai_personality_profiles 
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own behavior profiles" ON public.user_behavior_profiles 
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own predictions" ON public.ai_predictions 
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own mascots" ON public.shadow_mascots 
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own voice interactions" ON public.voice_interactions 
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own onboarding" ON public.user_onboarding_profiles 
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own logout restrictions" ON public.logout_restrictions 
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own learning data" ON public.ai_learning_data 
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own quest schedules" ON public.quest_reset_schedules 
    FOR ALL USING (auth.uid() = user_id);

-- Public access for templates
ALTER TABLE public.quest_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active quest templates" ON public.quest_templates 
    FOR SELECT USING (is_active = true);

-- Functions for AI System

-- Function to update AI personality adaptation
CREATE OR REPLACE FUNCTION update_ai_adaptation(
    p_user_id UUID,
    p_interaction_success BOOLEAN,
    p_interaction_type TEXT
) RETURNS VOID AS $$
BEGIN
    UPDATE public.ai_personality_profiles
    SET 
        adaptation_level = CASE 
            WHEN p_interaction_success THEN LEAST(1.0, adaptation_level + 0.05)
            ELSE GREATEST(0.0, adaptation_level - 0.02)
        END,
        last_updated = NOW()
    WHERE user_id = p_user_id;
    
    -- Log the adaptation change
    INSERT INTO public.ai_learning_data (user_id, learning_type, input_data, learning_outcome)
    VALUES (
        p_user_id,
        'adaptation_update',
        jsonb_build_object('interaction_type', p_interaction_type, 'success', p_interaction_success),
        jsonb_build_object('adaptation_change', CASE WHEN p_interaction_success THEN 0.05 ELSE -0.02 END)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get next quest reset time
CREATE OR REPLACE FUNCTION get_next_reset_time(
    p_user_id UUID,
    p_reset_type TEXT
) RETURNS TIMESTAMPTZ AS $$
DECLARE
    reset_record RECORD;
    next_reset TIMESTAMPTZ;
BEGIN
    SELECT * INTO reset_record 
    FROM public.quest_reset_schedules 
    WHERE user_id = p_user_id AND reset_type = p_reset_type AND is_active = true
    LIMIT 1;
    
    IF NOT FOUND THEN
        RETURN NULL;
    END IF;
    
    -- Calculate next reset based on type
    CASE p_reset_type
        WHEN 'daily' THEN
            next_reset := (CURRENT_DATE + INTERVAL '1 day' + reset_record.reset_time::INTERVAL) AT TIME ZONE reset_record.timezone;
        WHEN 'weekly' THEN
            next_reset := (DATE_TRUNC('week', CURRENT_DATE) + INTERVAL '7 days' + reset_record.reset_time::INTERVAL) AT TIME ZONE reset_record.timezone;
        WHEN 'monthly' THEN
            next_reset := (DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month' + reset_record.reset_time::INTERVAL) AT TIME ZONE reset_record.timezone;
        WHEN 'yearly' THEN
            next_reset := (DATE_TRUNC('year', CURRENT_DATE) + INTERVAL '1 year' + reset_record.reset_time::INTERVAL) AT TIME ZONE reset_record.timezone;
        ELSE
            next_reset := NOW() + INTERVAL '1 day';
    END CASE;
    
    -- Update the next_reset in the schedule
    UPDATE public.quest_reset_schedules 
    SET next_reset = next_reset
    WHERE id = reset_record.id;
    
    RETURN next_reset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create AI profiles when user completes onboarding
CREATE OR REPLACE FUNCTION auto_initialize_ai_system() 
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.onboarding_completed = true AND OLD.onboarding_completed = false THEN
        -- Initialize AI personality profile
        INSERT INTO public.ai_personality_profiles (user_id, personality_type, personality_data)
        SELECT NEW.id, 'system_voice', '{}'::jsonb
        WHERE NOT EXISTS (
            SELECT 1 FROM public.ai_personality_profiles WHERE user_id = NEW.id
        );
        
        -- Initialize behavior tracking
        INSERT INTO public.user_behavior_profiles (user_id)
        SELECT NEW.id
        WHERE NOT EXISTS (
            SELECT 1 FROM public.user_behavior_profiles WHERE user_id = NEW.id
        );
        
        -- Set up default quest reset schedules
        INSERT INTO public.quest_reset_schedules (user_id, reset_type, reset_time)
        VALUES 
            (NEW.id, 'daily', '00:00:00'),
            (NEW.id, 'weekly', '00:00:00'),
            (NEW.id, 'monthly', '00:00:00')
        ON CONFLICT (user_id, reset_type) DO NOTHING;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_auto_initialize_ai_system ON public.users;
CREATE TRIGGER trigger_auto_initialize_ai_system
    AFTER UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION auto_initialize_ai_system();