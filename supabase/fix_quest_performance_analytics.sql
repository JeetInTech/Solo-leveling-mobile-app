-- Fix quest_performance_analytics table to add missing updated_at column and unique constraint
-- Run this if the table already exists and is missing the updated_at column

ALTER TABLE quest_performance_analytics 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Update existing rows to have updated_at set to created_at
UPDATE quest_performance_analytics 
SET updated_at = created_at 
WHERE updated_at IS NULL;

-- Add unique constraint if it doesn't exist (for ON CONFLICT clause)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'quest_performance_analytics_user_id_analysis_date_quest_type_key'
    ) THEN
        ALTER TABLE quest_performance_analytics 
        ADD CONSTRAINT quest_performance_analytics_user_id_analysis_date_quest_type_key 
        UNIQUE (user_id, analysis_date, quest_type);
    END IF;
END $$;
