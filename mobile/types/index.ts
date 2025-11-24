export interface User {
  id: string
  email: string
  username: string
  created_at: string
  avatar_config: {
    mood: string
    skin: string
  }
  timezone: string
  sensor_permissions: {
    steps: boolean
    sleep: boolean
    hr: boolean
    screen_time: boolean
  }
  privacy_settings: {
    show_on_leaderboard: boolean
    allow_friend_requests: boolean
  }
}

export interface Stats {
  user_id: string
  strength: number
  discipline: number
  intelligence: number
  vitality: number
  focus: number
  skill: number
  total_points: number
  level: number
  phase: string
  level_progress: number
  last_updated: string
}

export interface Quest {
  id: string
  user_id: string
  title: string
  description?: string
  target_duration_sec: number
  reward_points: number
  difficulty: number
  created_at: string
  due_at?: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  source: 'ai' | 'user' | 'secret'
  metadata: any
  stat_target?: string
}

export interface Achievement {
  id: string
  user_id: string
  name: string
  badge_id: string
  earned_at: string
  meta: any
}

export interface LeaderboardEntry {
  id: string
  user_id: string
  username: string
  level: number
  total_points: number
  rank?: number
  week_start?: string
  last_update: string
}

export interface Streak {
  user_id: string
  current_streak: number
  best_streak: number
  streak_started?: string
  last_active: string
}

export interface PhaseDefinition {
  phase_name: string
  min_level: number
  passive_bonuses: any
  display_order: number
  description?: string
}
