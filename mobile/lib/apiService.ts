/**
 * Complete API Service
 * Centralized API service that matches all backend endpoints
 */

import api from './api'
import type { 
  User, Stats, Quest, Achievement, LeaderboardEntry, 
  Streak, PhaseDefinition, QuestCompletionHistory,
  QuestPerformanceAnalytics 
} from '../types'

/**
 * Authentication Endpoints
 */
export const authService = {
  async login(email: string, password: string) {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },

  async register(email: string, username: string, password: string) {
    const response = await api.post('/auth/register', { 
      email, 
      username, 
      password 
    })
    return response.data
  },

  async logout() {
    const response = await api.post('/auth/logout')
    return response.data
  },

  async refreshToken() {
    const response = await api.post('/auth/refresh')
    return response.data
  }
}

/**
 * User Endpoints
 */
export const userService = {
  async getMe(): Promise<User> {
    const response = await api.get('/users/me')
    return response.data
  },

  async updateMe(data: Partial<User>): Promise<User> {
    const response = await api.put('/users/me', data)
    return response.data
  },

  async patchMe(data: Partial<User>): Promise<User> {
    const response = await api.patch('/users/me', data)
    return response.data
  }
}

/**
 * Stats Endpoints
 */
export const statsService = {
  async getMyStats(): Promise<Stats> {
    const response = await api.get('/stats/me')
    return response.data
  },

  async recalculateStats(): Promise<Stats> {
    const response = await api.post('/stats/recalculate')
    return response.data
  },

  async getHistory(limit: number = 50, offset: number = 0) {
    const response = await api.get(`/stats/history?limit=${limit}&offset=${offset}`)
    return response.data
  },

  async getShadowLog(limit: number = 100, offset: number = 0, eventType?: string) {
    const params = new URLSearchParams()
    params.append('limit', limit.toString())
    params.append('offset', offset.toString())
    if (eventType) params.append('event_type', eventType)
    const response = await api.get(`/stats/shadow-log?${params.toString()}`)
    return response.data
  },

  async getPowerGraph(days: number = 30) {
    const response = await api.get(`/stats/power-graph?days=${days}`)
    return response.data
  }
}

/**
 * Quest Endpoints
 */
export const questService = {
  async getTodayQuests(): Promise<Quest[]> {
    const response = await api.get('/quests/today')
    return response.data
  },

  async getQuest(questId: string): Promise<Quest> {
    const response = await api.get(`/quests/${questId}`)
    return response.data
  },

  async assignQuests(behaviorAnswers?: any) {
    const response = await api.post('/quests/assign', { behavior_answers: behaviorAnswers })
    return response.data
  },

  async createQuest(quest: {
    title: string
    description?: string
    target_duration_sec?: number
    reward_points?: number
    difficulty?: number
    stat_target?: string
    metadata?: any
  }): Promise<Quest> {
    const response = await api.post('/quests/create', quest)
    return response.data
  },

  async startQuest(questId: string) {
    const response = await api.post(`/quests/${questId}/start`)
    return response.data
  },

  async completeQuest(questId: string, completion: {
    start_time?: string
    complete_time: string
    behavior_answers?: any
    sensors_snapshot?: any
  }) {
    const response = await api.post(`/quests/${questId}/complete`, completion)
    return response.data
  },

  async generateQuestDetails(questId: string) {
    const response = await api.post(`/quests/${questId}/generate-details`)
    return response.data
  }
}

/**
 * Advanced Quest Endpoints
 */
export const advancedQuestService = {
  async generateQuests(request: {
    quest_type: 'daily' | 'weekly' | 'monthly' | 'yearly'
    count?: number
    force_regenerate?: boolean
    difficulty_override?: number
    stat_focus?: string
  }) {
    const response = await api.post('/quests/generate', request)
    return response.data
  },

  async getDailyQuests(autoGenerate: boolean = true) {
    const response = await api.get(`/quests/daily?auto_generate=${autoGenerate}`)
    return response.data
  },

  async getWeeklyQuests(autoGenerate: boolean = true) {
    const response = await api.get(`/quests/weekly?auto_generate=${autoGenerate}`)
    return response.data
  },

  async getMonthlyQuests(autoGenerate: boolean = true) {
    const response = await api.get(`/quests/monthly?auto_generate=${autoGenerate}`)
    return response.data
  },

  async createTemplate(template: {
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
  }) {
    const response = await api.post('/quests/templates', template)
    return response.data
  },

  async getTemplates(category?: string, includePublic: boolean = true) {
    const params = new URLSearchParams()
    if (category) params.append('category', category)
    params.append('include_public', includePublic.toString())
    const response = await api.get(`/quests/templates?${params.toString()}`)
    return response.data
  },

  async setupSchedule(preferences: {
    timezone?: string
    daily_reset_time?: string
    weekly_reset_day?: number
    enable_daily_generation?: boolean
    enable_weekly_generation?: boolean
    enable_monthly_generation?: boolean
    daily_quest_count?: number
    weekly_quest_count?: number
    monthly_quest_count?: number
  }) {
    const response = await api.post('/quests/schedule/setup', preferences)
    return response.data
  },

  async getSchedules() {
    const response = await api.get('/quests/schedule')
    return response.data
  },

  async submitFeedback(feedback: {
    quest_id: string
    completion_time_minutes?: number
    difficulty_rating: number
    satisfaction_rating: number
    notes?: string
  }) {
    const response = await api.post('/quests/feedback', feedback)
    return response.data
  },

  async getAnalytics(days: number = 30): Promise<{
    period_days: number
    summary: any
    analytics: QuestPerformanceAnalytics[]
    recent_completions: QuestCompletionHistory[]
  }> {
    const response = await api.get(`/quests/analytics?days=${days}`)
    return response.data
  },

  async getSuggestions(statFocus?: string, difficulty?: number) {
    const params = new URLSearchParams()
    if (statFocus) params.append('stat_focus', statFocus)
    if (difficulty) params.append('difficulty', difficulty.toString())
    const response = await api.get(`/quests/suggestions?${params.toString()}`)
    return response.data
  }
}

/**
 * Achievement Endpoints
 */
export const achievementService = {
  async getMyAchievements(): Promise<Achievement[]> {
    const response = await api.get('/achievements/me')
    return response.data
  },

  async getAchievement(achievementId: string): Promise<Achievement> {
    const response = await api.get(`/achievements/${achievementId}`)
    return response.data
  }
}

/**
 * Leaderboard Endpoints
 */
export const leaderboardService = {
  async getLeaderboard(timeRange: 'weekly' | 'monthly' | 'all-time' = 'weekly'): Promise<LeaderboardEntry[]> {
    const response = await api.get(`/leaderboard/${timeRange}`)
    return response.data
  },

  async getMyRank() {
    const response = await api.get('/leaderboard/my-rank')
    return response.data
  }
}

/**
 * AI Enhanced Endpoints
 */
export const aiService = {
  // Onboarding
  async startOnboarding() {
    const response = await api.post('/ai/onboarding/start')
    return response.data
  },

  async submitPersonalInfo(data: {
    full_name: string
    age_range: string
    fitness_level: string
    solo_leveling_knowledge: string
  }) {
    const response = await api.post('/ai/onboarding/personal-info', data)
    return response.data
  },

  async submitGoalsMotivation(data: {
    primary_goals: string[]
    motivation_style: string
    preferred_communication: string
    stress_management_preferences: any
  }) {
    const response = await api.post('/ai/onboarding/goals-motivation', data)
    return response.data
  },

  async submitScheduleSetup(data: {
    daily_schedule: any
    timezone: string
    preferred_quest_times: number[]
  }) {
    const response = await api.post('/ai/onboarding/schedule-setup', data)
    return response.data
  },

  async setupAIPersonality(data: {
    personality_preferences: any
    voice_assistant_enabled: boolean
    smart_notifications: boolean
    adaptive_difficulty: boolean
  }) {
    const response = await api.post('/ai/onboarding/ai-personality', data)
    return response.data
  },

  async getOnboardingStatus() {
    const response = await api.get('/ai/onboarding/status')
    return response.data
  },

  async getOnboardingProfile() {
    const response = await api.get('/ai/onboarding/profile')
    return response.data
  },

  async saveOnboardingProfile(profile: any) {
    const response = await api.post('/ai/onboarding/profile', profile)
    return response.data
  },

  async completeOnboarding() {
    const response = await api.post('/ai/onboarding/complete')
    return response.data
  },

  // Voice Interaction
  async voiceInteraction(data: {
    input_text: string
    interaction_type?: string
    context?: any
  }) {
    const response = await api.post('/ai/voice-interaction', data)
    return response.data
  },

  async chat(message: string, context?: any) {
    const response = await api.post('/ai/chat', { message, context })
    return response.data
  },

  async getDailyInsight() {
    const response = await api.get('/ai/daily-insight')
    return response.data
  },

  // Voice Assistant
  async processVoiceInput(data: {
    input_text: string
    interaction_type?: string
    context?: any
  }) {
    const response = await api.post('/ai/voice/process', data)
    return response.data
  },

  async getVoiceGreeting() {
    const response = await api.get('/ai/voice/greeting')
    return response.data
  },

  async getDailyMotivation() {
    const response = await api.get('/ai/voice/motivation')
    return response.data
  },

  // Personality
  async getPersonality() {
    const response = await api.get('/ai/personality')
    return response.data
  },

  async updatePersonality(data: any) {
    const response = await api.put('/ai/personality', data)
    return response.data
  },

  async getAvailablePersonalities() {
    const response = await api.get('/ai/personality/available')
    return response.data
  },

  // Mascots
  async getActiveMascot() {
    const response = await api.get('/ai/mascot/active')
    return response.data
  },

  async getAllMascots() {
    const response = await api.get('/ai/mascots')
    return response.data
  },

  async getUnlockableMascots() {
    const response = await api.get('/ai/mascots/unlockable')
    return response.data
  },

  async unlockMascot(data: {
    mascot_type: string
    custom_name?: string
  }) {
    const response = await api.post('/ai/mascots/unlock', data)
    return response.data
  },

  async interactWithMascot(mascotId: string, data: {
    interaction_type: string
  }) {
    const response = await api.post(`/ai/mascots/${mascotId}/interact`, data)
    return response.data
  },

  async setActiveMascot(mascotId: string) {
    const response = await api.put(`/ai/mascots/${mascotId}/activate`)
    return response.data
  },

  async getMascotDailyMessage() {
    const response = await api.get('/ai/mascot/daily-message')
    return response.data
  },

  // Insights
  async getInsights() {
    const response = await api.get('/ai/insights')
    return response.data
  },

  async getPerformanceTrends() {
    const response = await api.get('/ai/performance-trends')
    return response.data
  },

  async getRecommendations() {
    const response = await api.get('/ai/recommendations')
    return response.data
  },

  // Logout Management
  async checkLogoutRestrictions() {
    const response = await api.post('/ai/logout/check')
    return response.data
  },

  async forceLogout(acknowledgePenalties: boolean) {
    const response = await api.post('/ai/logout/force', {
      acknowledge_penalties: acknowledgePenalties
    })
    return response.data
  }
}

/**
 * Avatar Endpoints
 */
export const avatarService = {
  async speak(eventType: string, context?: any) {
    const response = await api.post('/avatar/speak', {
      event_type: eventType,
      context
    })
    return response.data
  },

  async getState() {
    const response = await api.get('/avatar/state')
    return response.data
  },

  async updateState(mood?: string, skin?: string) {
    const response = await api.patch('/avatar/state', { mood, skin })
    return response.data
  }
}

/**
 * Admin Endpoints (if user has admin access)
 */
export const adminService = {
  async startTournament() {
    const response = await api.post('/admin/tournament/start')
    return response.data
  },

  async endTournament(tournamentId: string) {
    const response = await api.post(`/admin/tournament/${tournamentId}/end`)
    return response.data
  },

  async seedSecretChallenge(userId: string) {
    const response = await api.post('/admin/seed-secret-challenge', { user_id: userId })
    return response.data
  },

  async processResets() {
    const response = await api.post('/admin/process-resets')
    return response.data
  }
}

// Export all services as default
export default {
  auth: authService,
  user: userService,
  stats: statsService,
  quest: questService,
  advancedQuest: advancedQuestService,
  achievement: achievementService,
  leaderboard: leaderboardService,
  ai: aiService,
  avatar: avatarService,
  admin: adminService
}
