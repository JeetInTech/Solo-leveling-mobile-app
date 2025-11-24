-- Solo Leveling Mobile App - Database Schema
-- Supabase / PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    avatar_config JSONB DEFAULT '{"mood": "neutral", "skin": "default"}',
    timezone TEXT DEFAULT 'UTC',
    sensor_permissions JSONB DEFAULT '{"steps": false, "sleep": false, "hr": false, "screen_time": false}',
    privacy_settings JSONB DEFAULT '{"show_on_leaderboard": true, "allow_friend_requests": true}',
    last_active TIMESTAMPTZ DEFAULT NOW()
);

-- Stats table (per-user progression)
CREATE TABLE public.stats (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    strength INT NOT NULL DEFAULT 0,
    discipline INT NOT NULL DEFAULT 0,
    intelligence INT NOT NULL DEFAULT 0,
    vitality INT NOT NULL DEFAULT 0,
    focus INT NOT NULL DEFAULT 0,
    skill INT NOT NULL DEFAULT 0,
    total_points INT NOT NULL DEFAULT 0,
    level INT NOT NULL DEFAULT 1,
    phase TEXT NOT NULL DEFAULT 'infant',
    level_progress FLOAT NOT NULL DEFAULT 0,
    last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Phase definitions (config table)
CREATE TABLE public.phase_definitions (
    phase_name TEXT PRIMARY KEY,
    min_level INT NOT NULL,
    passive_bonuses JSONB NOT NULL DEFAULT '{}',
    display_order INT NOT NULL,
    description TEXT
);

-- Quests table
CREATE TABLE public.quests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    target_duration_sec INT DEFAULT 0,
    reward_points INT NOT NULL DEFAULT 10,
    difficulty INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'failed')),
    source TEXT NOT NULL DEFAULT 'ai' CHECK (source IN ('ai', 'user', 'secret')),
    metadata JSONB DEFAULT '{}',
    stat_target TEXT CHECK (stat_target IN ('strength', 'discipline', 'intelligence', 'vitality', 'focus', 'skill'))
);

-- Task logs (history of completions)
CREATE TABLE public.task_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    quest_id UUID REFERENCES public.quests(id) ON DELETE SET NULL,
    start_time TIMESTAMPTZ,
    complete_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    points_awarded INT NOT NULL DEFAULT 0,
    completion_timing TEXT CHECK (completion_timing IN ('on_time', 'late', 'early')),
    behavior_answers JSONB DEFAULT '{}',
    sensors_snapshot JSONB DEFAULT '{}',
    combo_index INT DEFAULT 0,
    streak_day INT DEFAULT 0
);

-- Achievements table
CREATE TABLE public.achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    badge_id TEXT NOT NULL,
    earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    meta JSONB DEFAULT '{}'
);

-- Leaderboard entries
CREATE TABLE public.leaderboard_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    level INT NOT NULL DEFAULT 1,
    total_points INT NOT NULL DEFAULT 0,
    rank INT,
    week_start DATE,
    last_update TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, week_start)
);

-- Streaks table
CREATE TABLE public.streaks (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    current_streak INT NOT NULL DEFAULT 0,
    best_streak INT NOT NULL DEFAULT 0,
    streak_started DATE,
    last_active DATE NOT NULL DEFAULT CURRENT_DATE
);

-- Config table (global parameters)
CREATE TABLE public.config (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tournaments table
CREATE TABLE public.tournaments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    participants JSONB DEFAULT '[]',
    winners JSONB DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'completed')),
    rewards JSONB DEFAULT '{}'
);

-- Shadow log (event history)
CREATE TABLE public.shadow_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}',
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_quests_user_id ON public.quests(user_id);
CREATE INDEX idx_quests_status ON public.quests(status);
CREATE INDEX idx_quests_due_at ON public.quests(due_at);
CREATE INDEX idx_task_logs_user_id ON public.task_logs(user_id);
CREATE INDEX idx_task_logs_complete_time ON public.task_logs(complete_time);
CREATE INDEX idx_leaderboard_rank ON public.leaderboard_entries(rank);
CREATE INDEX idx_leaderboard_week ON public.leaderboard_entries(week_start);
CREATE INDEX idx_shadow_log_user_id ON public.shadow_log(user_id);
CREATE INDEX idx_shadow_log_timestamp ON public.shadow_log(timestamp);

-- Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shadow_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own stats" ON public.stats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own quests" ON public.quests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own task logs" ON public.task_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own achievements" ON public.achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own streaks" ON public.streaks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own shadow log" ON public.shadow_log FOR SELECT USING (auth.uid() = user_id);

-- Public read access for leaderboard
CREATE POLICY "Anyone can view leaderboard" ON public.leaderboard_entries FOR SELECT USING (true);

-- Public read access for phase definitions
ALTER TABLE public.phase_definitions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view phases" ON public.phase_definitions FOR SELECT USING (true);

-- Public read access for tournaments
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view tournaments" ON public.tournaments FOR SELECT USING (true);
