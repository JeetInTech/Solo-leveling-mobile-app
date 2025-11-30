import api from './api'
import { AIPersonality, ShadowMascot, VoiceResponse, UserOnboarding } from '../types'

/**
 * AI System API Service
 * Handles all AI-related features including voice assistant, mascots, and personalization
 */

// Voice Assistant
export const voiceAssistant = {
  async processInput(voiceInput: string, context?: any): Promise<VoiceResponse> {
    const response = await api.post('/ai/voice/process', { 
      voice_input: voiceInput,
      context 
    })
    return response.data
  },

  async getGreeting(): Promise<VoiceResponse> {
    const response = await api.get('/ai/voice/greeting')
    return response.data
  },

  async getDailyMotivation(): Promise<VoiceResponse> {
    const response = await api.get('/ai/voice/motivation')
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
  async generatePersonalizedQuests(questType: string = 'daily', count: number = 3): Promise<any[]> {
    const response = await api.post('/quests/generate', {
      quest_type: questType,
      count
    })
    return response.data
  },

  async getQuestSchedules(): Promise<any[]> {
    const response = await api.get('/quests/schedules')
    return response.data
  },

  async updateQuestSchedule(scheduleId: string, settings: any): Promise<any> {
    const response = await api.put(`/quests/schedules/${scheduleId}`, settings)
    return response.data
  },

  async getQuestAnalytics(): Promise<any> {
    const response = await api.get('/quests/analytics')
    return response.data
  }
}

// User Onboarding
export const onboarding = {
  async getProfile(): Promise<UserOnboarding | null> {
    try {
      const response = await api.get('/onboarding/profile')
      return response.data
    } catch (error) {
      console.warn('Failed to get onboarding profile:', error)
      return null
    }
  },

  async saveProfile(profile: Partial<UserOnboarding>): Promise<UserOnboarding> {
    const response = await api.post('/onboarding/profile', profile)
    return response.data
  },

  async completeOnboarding(): Promise<void> {
    await api.post('/onboarding/complete')
  },

  async isOnboardingCompleted(): Promise<boolean> {
    const response = await api.get('/onboarding/status')
    return response.data.completed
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

export default {
  voiceAssistant,
  aiPersonality,
  shadowMascots,
  advancedQuests,
  onboarding,
  aiInsights
}
