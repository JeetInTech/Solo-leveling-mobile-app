-- Seed data for Solo Leveling Mobile App

-- Phase definitions
INSERT INTO public.phase_definitions (phase_name, min_level, passive_bonuses, display_order, description) VALUES
('infant', 1, '{}', 1, 'The beginning of your journey'),
('human', 10, '{"flat_points_bonus": 2}', 2, 'You have awakened to your potential'),
('warrior', 30, '{"xp_multiplier": 1.05}', 3, 'A battle-hardened fighter'),
('monarch', 60, '{"streak_multiplier_bonus": 1.10}', 4, 'Ruler of your domain'),
('demigod', 100, '{"xp_multiplier": 1.15, "flat_points_bonus": 5}', 5, 'Transcending mortal limits'),
('god', 150, '{"xp_multiplier": 1.25, "flat_points_bonus": 10}', 6, 'Divine power flows through you'),
('beyond', 200, '{"xp_multiplier": 1.50, "flat_points_bonus": 20, "streak_multiplier_bonus": 1.20}', 7, 'Beyond comprehension');

-- Config values
INSERT INTO public.config (key, value, description) VALUES
('leveling', '{
  "base_points": 10,
  "growth_factor": 1.05,
  "tier_thresholds": {
    "tier1": {"max_level": 20, "base": 10},
    "tier2": {"max_level": 40, "base": 20},
    "tier3": {"max_level": 60, "base": 30},
    "tier4": {"base": 50}
  }
}', 'Leveling formula parameters'),

('combo', '{
  "threshold": 3,
  "multiplier": 0.05,
  "max_combo": 10
}', 'Combo system parameters'),

('streak', '{
  "daily_boost": 0.01,
  "cap_days": 30,
  "milestone_titles": {
    "3": "Consistent",
    "7": "Dedicated",
    "30": "Unstoppable",
    "100": "Legendary"
  }
}', 'Streak system parameters'),

('quest_generation', '{
  "daily_limit": 8,
  "difficulty_levels": [1, 2, 3, 4, 5],
  "adaptive_window": 7,
  "success_rate_low": 0.5,
  "success_rate_high": 0.85
}', 'Quest generation and adaptive difficulty'),

('behavior_patterns', '{
  "wake_early": {"threshold_hour": 7, "occurrences": 3, "window_days": 7, "stat": "discipline", "points": 1},
  "study_long": {"threshold_minutes": 60, "occurrences": 3, "window_days": 7, "stat": "intelligence", "points": 1},
  "exercise_regular": {"occurrences": 3, "window_days": 7, "stat": "strength", "points": 1}
}', 'Behavior pattern recognition rules'),

('perfect_day', '{
  "stat_bonus": 5,
  "badge_id": "perfect_day"
}', 'Perfect day completion bonus'),

('secret_challenges', '{
  "spawn_probability": 0.15,
  "min_points": 10,
  "max_points": 30
}', 'Secret challenge parameters'),

('tournaments', '{
  "weekly_reset_day": 1,
  "top_winners": 20,
  "rewards": {
    "1": {"title": "Champion", "points": 500},
    "2": {"title": "Runner-up", "points": 300},
    "3": {"title": "Third Place", "points": 200}
  }
}', 'Tournament configuration');

-- Sample quest templates (for AI generation fallback)
CREATE TABLE public.quest_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    difficulty INT NOT NULL,
    target_duration_sec INT DEFAULT 0,
    reward_points INT NOT NULL,
    stat_target TEXT,
    tags TEXT[] DEFAULT '{}',
    active BOOLEAN DEFAULT true
);

INSERT INTO public.quest_templates (title, description, difficulty, target_duration_sec, reward_points, stat_target, tags) VALUES
('Morning Workout', 'Complete a 30-minute workout session', 2, 1800, 15, 'strength', ARRAY['exercise', 'morning']),
('Deep Study Session', 'Focus on studying for 60 minutes', 3, 3600, 20, 'intelligence', ARRAY['study', 'focus']),
('Meditation Practice', 'Practice mindfulness meditation for 15 minutes', 1, 900, 10, 'focus', ARRAY['wellness', 'meditation']),
('Early Rise', 'Wake up before 7 AM', 2, 0, 12, 'discipline', ARRAY['morning', 'routine']),
('Skill Building', 'Practice a new skill for 45 minutes', 3, 2700, 18, 'skill', ARRAY['learning', 'skill']),
('Healthy Meal Prep', 'Prepare a nutritious meal', 2, 1800, 15, 'vitality', ARRAY['health', 'cooking']),
('Reading Time', 'Read for 30 minutes', 2, 1800, 12, 'intelligence', ARRAY['reading', 'knowledge']),
('Clean Environment', 'Organize and clean your workspace', 2, 1200, 10, 'discipline', ARRAY['organization', 'productivity']),
('Social Connection', 'Have a meaningful conversation', 1, 0, 8, 'vitality', ARRAY['social', 'wellness']),
('Creative Work', 'Work on a creative project for 45 minutes', 3, 2700, 20, 'skill', ARRAY['creativity', 'project']);

-- Badge definitions
CREATE TABLE public.badge_definitions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    icon_url TEXT,
    rarity TEXT CHECK (rarity IN ('common', 'rare', 'epic', 'legendary'))
);

INSERT INTO public.badge_definitions (id, name, description, rarity) VALUES
('perfect_day', 'Perfect Day', 'Completed all daily quests', 'rare'),
('first_level', 'First Steps', 'Reached level 1', 'common'),
('level_10', 'Awakened', 'Reached level 10', 'common'),
('level_30', 'Warrior', 'Reached level 30', 'rare'),
('level_60', 'Monarch', 'Reached level 60', 'epic'),
('level_100', 'Demigod', 'Reached level 100', 'legendary'),
('streak_3', 'Consistent', '3-day streak', 'common'),
('streak_7', 'Dedicated', '7-day streak', 'rare'),
('streak_30', 'Unstoppable', '30-day streak', 'epic'),
('streak_100', 'Legendary', '100-day streak', 'legendary'),
('combo_5', 'Combo Master', '5 quests in a row', 'rare'),
('secret_finder', 'Secret Seeker', 'Completed a secret challenge', 'epic'),
('tournament_winner', 'Champion', 'Won a weekly tournament', 'legendary');
