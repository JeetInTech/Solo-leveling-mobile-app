import api from './api'
import { AIPersonality, ShadowMascot, VoiceResponse, UserOnboarding } from '../types'

/**
 * AI System API Service
 * Handles all AI-related features including voice assistant, mascots, and personalization
 */

// Voice Assistant
export const voiceAssistant = {
  async processInput(voiceInput: string, context?: any): Promise<VoiceResponse> {
    const response = await api.post('/ai/voice-interaction', { 
      input_text: voiceInput,
      interaction_type: 'command',
      context 
    })
    return response.data.response
  },

  async getGreeting(): Promise<{ text: string }> {
    const response = await api.get('/ai/voice/greeting')
    return response.data
  },

  async getDailyMotivation(): Promise<{ text: string }> {
    const response = await api.get('/ai/voice/motivation')
    return response.data
  },

  async chat(message: string, context?: any): Promise<any> {
    const response = await api.post('/ai/chat', { message, context })
    return response.data
  },

  async getDailyInsight(): Promise<any> {
    const response = await api.get('/ai/daily-insight')
    return response.data
  }
}

// AI Personality
export const aiPersonality = {
  async getProfile(): Promise<AIPersonality> {
    const response = await api.get('/ai/personality')
    return response.data
  },

  async updatePersonality(personalityType: string, settings?: any): Promise<AIPersonality> {
    const response = await api.put('/ai/personality', {
      personality_type: personalityType,
      ...settings
    })
    return response.data
  },

  async getAvailablePersonalities(): Promise<string[]> {
    const response = await api.get('/ai/personality/available')
    return response.data
  }
}

// Shadow Mascots
export const shadowMascots = {
  async getActiveMascot(): Promise<ShadowMascot | null> {
    try {
      const response = await api.get('/ai/mascot/active')
      return response.data
    } catch (error) {
      console.warn('Failed to get active mascot:', error)
      return null
    }
  },

  async getAllMascots(): Promise<ShadowMascot[]> {
    const response = await api.get('/ai/mascots')
    return response.data
  },

  async getUnlockableMascots(): Promise<any[]> {
    const response = await api.get('/ai/mascots/unlockable')
    return response.data
  },

  async unlockMascot(mascotType: string, customName?: string): Promise<ShadowMascot> {
    const response = await api.post('/ai/mascots/unlock', {
      mascot_type: mascotType,
      custom_name: customName
    })
    return response.data
  },

  async interactWithMascot(mascotId: string, interactionType: string): Promise<any> {
    const response = await api.post(`/ai/mascots/${mascotId}/interact`, {
      interaction_type: interactionType
    })
    return response.data
  },

  async setActiveMascot(mascotId: string): Promise<ShadowMascot> {
    const response = await api.put(`/ai/mascots/${mascotId}/activate`)
    return response.data
  },

  async getDailyMessage(): Promise<string | null> {
    try {
      const response = await api.get('/ai/mascot/daily-message')
      return response.data.message
    } catch (error) {
      console.warn('Failed to get daily message:', error)
      return null
    }
  }
}

// Advanced Quest Generation
export const advancedQuests = {
  async generatePersonalizedQuests(questType: string = 'daily', count: number = 3, options?: {
    force_regenerate?: boolean
    difficulty_override?: number
    stat_focus?: string
  }): Promise<any[]> {
    const response = await api.post('/quests/generate', {
      quest_type: questType,
      count,
      ...options
    })
    return response.data
  },

  async getDailyQuests(autoGenerate: boolean = true): Promise<any[]> {
    const response = await api.get(`/quests/daily?auto_generate=${autoGenerate}`)
    return response.data
  },

  async getWeeklyQuests(autoGenerate: boolean = true): Promise<any[]> {
    const response = await api.get(`/quests/weekly?auto_generate=${autoGenerate}`)
    return response.data
  },

  async getMonthlyQuests(autoGenerate: boolean = true): Promise<any[]> {
    const response = await api.get(`/quests/monthly?auto_generate=${autoGenerate}`)
    return response.data
  },

  async createCustomTemplate(template: {
    template_name: string
    category: string
    difficulty_level: string
    title_template: string
    description_template: string
    stat_target?: string
    reward_points?: number
    duration_minutes?: number
    is_public?: boolean
    metadata?: any
  }): Promise<any> {
    const response = await api.post('/quests/templates', template)
    return response.data
  },

  async getQuestTemplates(category?: string, includePublic: boolean = true): Promise<any[]> {
    const params = new URLSearchParams()
    if (category) params.append('category', category)
    params.append('include_public', includePublic.toString())
    const response = await api.get(`/quests/templates?${params.toString()}`)
    return response.data
  },

  async setupQuestSchedules(preferences: {
    timezone?: string
    daily_reset_time?: string
    weekly_reset_day?: number
    enable_daily_generation?: boolean
    enable_weekly_generation?: boolean
    enable_monthly_generation?: boolean
    daily_quest_count?: number
    weekly_quest_count?: number
    monthly_quest_count?: number
  }): Promise<any> {
    const response = await api.post('/quests/schedule/setup', preferences)
    return response.data
  },

  async getQuestSchedules(): Promise<any[]> {
    const response = await api.get('/quests/schedule')
    return response.data
  },

  async submitQuestFeedback(feedback: {
    quest_id: string
    completion_time_minutes?: number
    difficulty_rating: number
    satisfaction_rating: number
    notes?: string
  }): Promise<any> {
    const response = await api.post('/quests/feedback', feedback)
    return response.data
  },

  async getQuestAnalytics(days: number = 30): Promise<any> {
    const response = await api.get(`/quests/analytics?days=${days}`)
    return response.data
  },

  async getQuestSuggestions(statFocus?: string, difficulty?: number): Promise<any[]> {
    const params = new URLSearchParams()
    if (statFocus) params.append('stat_focus', statFocus)
    if (difficulty) params.append('difficulty', difficulty.toString())
    const response = await api.get(`/quests/suggestions?${params.toString()}`)
    return response.data
  }
}

// User Onboarding
export const onboarding = {
  async startOnboarding(): Promise<any> {
    const response = await api.post('/ai/onboarding/start')
    return response.data
  },

  async submitPersonalInfo(data: {
    full_name: string
    age_range: string
    fitness_level: string
    solo_leveling_knowledge: string
  }): Promise<any> {
    const response = await api.post('/ai/onboarding/personal-info', data)
    return response.data
  },

  async submitGoalsMotivation(data: {
    primary_goals: string[]
    motivation_style: string
    preferred_communication: string
    stress_management_preferences: any
  }): Promise<any> {
    const response = await api.post('/ai/onboarding/goals-motivation', data)
    return response.data
  },

  async submitScheduleSetup(data: {
    daily_schedule: any
    timezone: string
    preferred_quest_times: number[]
  }): Promise<any> {
    const response = await api.post('/ai/onboarding/schedule-setup', data)
    return response.data
  },

  async setupAIPersonality(data: {
    personality_preferences: any
    voice_assistant_enabled: boolean
    smart_notifications: boolean
    adaptive_difficulty: boolean
  }): Promise<any> {
    const response = await api.post('/ai/onboarding/ai-personality', data)
    return response.data
  },

  async getStatus(): Promise<any> {
    const response = await api.get('/ai/onboarding/status')
    return response.data
  },

  async getProfile(): Promise<UserOnboarding | null> {
    try {
      const response = await api.get('/ai/onboarding/profile')
      return response.data
    } catch (error) {
      console.warn('Failed to get onboarding profile:', error)
      return null
    }
  },

  async saveProfile(profile: Partial<UserOnboarding>): Promise<UserOnboarding> {
    const response = await api.post('/ai/onboarding/profile', profile)
    return response.data
  },

  async completeOnboarding(): Promise<void> {
    await api.post('/ai/onboarding/complete')
  },

  async isOnboardingCompleted(): Promise<boolean> {
    const response = await api.get('/ai/onboarding/status')
    return response.data.status === 'completed'
  }
}

// AI Insights & Recommendations
export const aiInsights = {
  async getPersonalizedInsights(): Promise<any> {
    const response = await api.get('/ai/insights')
    return response.data
  },

  async getPerformanceTrends(): Promise<any> {
    const response = await api.get('/ai/performance-trends')
    return response.data
  },

  async getRecommendations(): Promise<any[]> {
    const response = await api.get('/ai/recommendations')
    return response.data
  }
}

// Logout Management
export const logoutManagement = {
  async checkLogoutRestrictions(): Promise<any> {
    const response = await api.post('/ai/logout/check')
    return response.data
  },

  async forceLogout(acknowledgePenalties: boolean): Promise<any> {
    const response = await api.post('/ai/logout/force', {
      acknowledge_penalties: acknowledgePenalties
    })
    return response.data
  }
}

// Avatar Management
export const avatarManagement = {
  async triggerAvatarSpeak(eventType: string, context?: any): Promise<any> {
    const response = await api.post('/avatar/speak', {
      event_type: eventType,
      context
    })
    return response.data
  },

  async getAvatarState(): Promise<any> {
    const response = await api.get('/avatar/state')
    return response.data
  },

  async updateAvatarState(mood?: string, skin?: string): Promise<any> {
    const response = await api.patch('/avatar/state', { mood, skin })
    return response.data
  }
}

export default {
  voiceAssistant,
  aiPersonality,
  shadowMascots,
  advancedQuests,
  onboarding,
  aiInsights,
  logoutManagement,
  avatarManagement
}
