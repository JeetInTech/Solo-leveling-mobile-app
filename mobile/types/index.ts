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
  phase: 'bronze' | 'silver' | 'gold' | 'monarch' | 'demigod' | 'god' | string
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

// AI System Types
export interface AIPersonality {
  user_id: string
  personality_type: 'shadow_monarch' | 'system_voice' | 'mentor_igris'
  personality_data: any
  adaptation_level: number
  relationship_depth: string
  voice_settings: {
    voice_type: string
    speech_rate: number
    pitch: number
  }
}

export interface ShadowMascot {
  id: string
  user_id: string
  mascot_type: 'igris' | 'iron' | 'tank' | 'beru' | 'bellion'
  name: string
  level: number
  experience_points: number
  personality_traits: any
  abilities: string[]
  appearance_config: any
  mood_state: 'happy' | 'proud' | 'neutral' | 'concerned' | 'excited'
  last_interaction: string
  is_active: boolean
}

export interface VoiceResponse {
  text: string
  audio_cues: string[]
  actions: string[]
  intent: string
  confidence: number
  response_time_ms: number
  mascot_reaction?: {
    visible: boolean
    mascot_id?: string
    animation?: string
    duration_ms?: number
  }
}

export interface UserOnboarding {
  user_id: string
  full_name?: string
  age_range?: string
  fitness_level?: 'beginner' | 'intermediate' | 'advanced'
  primary_goals: string[]
  motivation_style?: 'challenging' | 'supportive' | 'systematic' | 'gamified'
  preferred_communication?: 'formal' | 'casual' | 'anime_style'
  solo_leveling_knowledge?: 'none' | 'basic' | 'fan' | 'expert'
  onboarding_completed_at?: string
}

export interface QuestResetSchedule {
  id: string
  user_id: string
  reset_type: 'daily' | 'weekly' | 'monthly' | 'yearly'
  reset_time: string
  timezone: string
  auto_generate_quests: boolean
  next_reset: string
  is_active: boolean
}
