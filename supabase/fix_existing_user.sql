-- Create missing user data for zenroy33@gmail.com (user_id: 17d7c6aa-6f2f-4357-a667-4d09fafef6f7)

-- Insert user profile
INSERT INTO public.users (id, email, username, created_at, avatar_config, timezone, sensor_permissions, privacy_settings, last_active)
VALUES (
    '17d7c6aa-6f2f-4357-a667-4d09fafef6f7',
    'zenroy33@gmail.com',
    'King',
    NOW(),
    '{"mood": "neutral", "skin": "default"}',
    'UTC',
    '{"steps": false, "sleep": false, "hr": false, "screen_time": false}',
    '{"show_on_leaderboard": true, "allow_friend_requests": true}',
    NOW()
)
ON CONFLICT (id) DO NOTHING;

-- Insert user stats
INSERT INTO public.stats (user_id, strength, discipline, intelligence, vitality, focus, skill, total_points, level, phase, level_progress, last_updated)
VALUES (
    '17d7c6aa-6f2f-4357-a667-4d09fafef6f7',
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    'infant',
    0.0,
    NOW()
)
ON CONFLICT (user_id) DO NOTHING;

-- Insert user streaks
INSERT INTO public.streaks (user_id, current_streak, best_streak, streak_started, last_active)
VALUES (
    '17d7c6aa-6f2f-4357-a667-4d09fafef6f7',
    0,
    0,
    NULL,
    CURRENT_DATE
)
ON CONFLICT (user_id) DO NOTHING;
