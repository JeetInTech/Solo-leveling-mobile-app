/**
 * React hooks for AI features
 */

import { useState, useEffect, useCallback } from 'react'
import apiServices from '../apiService'

const { ai: aiService, advancedQuest: advancedQuestService } = apiServices

/**
 * Hook for voice assistant
 */
export function useVoiceAssistant() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [lastResponse, setLastResponse] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const processInput = useCallback(async (input: string, context?: any) => {
    setIsProcessing(true)
    setError(null)
    try {
      const response = await aiService.voiceInteraction({
        input_text: input,
        interaction_type: 'command',
        context
      })
      setLastResponse(response)
      return response
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setIsProcessing(false)
    }
  }, [])

  const getGreeting = useCallback(async () => {
    try {
      const response = await aiService.getVoiceGreeting()
      return response
    } catch (err: any) {
      setError(err.message)
      throw err
    }
  }, [])

  const getMotivation = useCallback(async () => {
    try {
      const response = await aiService.getDailyMotivation()
      return response
    } catch (err: any) {
      setError(err.message)
      throw err
    }
  }, [])

  return {
    processInput,
    getGreeting,
    getMotivation,
    isProcessing,
    lastResponse,
    error
  }
}

/**
 * Hook for AI personality management
 */
export function useAIPersonality() {
  const [personality, setPersonality] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPersonality = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiService.getPersonality()
      setPersonality(data)
      return data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updatePersonality = useCallback(async (updates: any) => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiService.updatePersonality(updates)
      setPersonality(data)
      return data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getAvailableTypes = useCallback(async () => {
    try {
      const types = await aiService.getAvailablePersonalities()
      return types
    } catch (err: any) {
      setError(err.message)
      throw err
    }
  }, [])

  useEffect(() => {
    fetchPersonality()
  }, [])

  return {
    personality,
    loading,
    error,
    fetchPersonality,
    updatePersonality,
    getAvailableTypes
  }
}

/**
 * Hook for shadow mascots
 */
export function useShadowMascots() {
  const [mascots, setMascots] = useState<any[]>([])
  const [activeMascot, setActiveMascot] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMascots = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [all, active] = await Promise.all([
        aiService.getAllMascots(),
        aiService.getActiveMascot()
      ])
      setMascots(all)
      setActiveMascot(active)
      return { all, active }
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const unlockMascot = useCallback(async (mascotType: string, customName?: string) => {
    setLoading(true)
    setError(null)
    try {
      const mascot = await aiService.unlockMascot({
        mascot_type: mascotType,
        custom_name: customName
      })
      await fetchMascots() // Refresh list
      return mascot
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [fetchMascots])

  const setActive = useCallback(async (mascotId: string) => {
    setLoading(true)
    setError(null)
    try {
      const mascot = await aiService.setActiveMascot(mascotId)
      setActiveMascot(mascot)
      return mascot
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const interact = useCallback(async (mascotId: string, interactionType: string) => {
    try {
      const result = await aiService.interactWithMascot(mascotId, {
        interaction_type: interactionType
      })
      return result
    } catch (err: any) {
      setError(err.message)
      throw err
    }
  }, [])

  const getDailyMessage = useCallback(async () => {
    try {
      const message = await aiService.getMascotDailyMessage()
      return message
    } catch (err: any) {
      setError(err.message)
      throw err
    }
  }, [])

  useEffect(() => {
    fetchMascots()
  }, [])

  return {
    mascots,
    activeMascot,
    loading,
    error,
    fetchMascots,
    unlockMascot,
    setActive,
    interact,
    getDailyMessage
  }
}

/**
 * Hook for onboarding flow
 */
export function useOnboarding() {
  const [status, setStatus] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getStatus = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiService.getOnboardingStatus()
      setStatus(data)
      return data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const start = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiService.startOnboarding()
      setStatus(data)
      return data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const submitPersonalInfo = useCallback(async (info: any) => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiService.submitPersonalInfo(info)
      await getStatus()
      return data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [getStatus])

  const submitGoalsMotivation = useCallback(async (data: any) => {
    setLoading(true)
    setError(null)
    try {
      const result = await aiService.submitGoalsMotivation(data)
      await getStatus()
      return result
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [getStatus])

  const submitSchedule = useCallback(async (data: any) => {
    setLoading(true)
    setError(null)
    try {
      const result = await aiService.submitScheduleSetup(data)
      await getStatus()
      return result
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [getStatus])

  const setupPersonality = useCallback(async (data: any) => {
    setLoading(true)
    setError(null)
    try {
      const result = await aiService.setupAIPersonality(data)
      await getStatus()
      return result
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [getStatus])

  const complete = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      await aiService.completeOnboarding()
      await getStatus()
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [getStatus])

  useEffect(() => {
    getStatus()
  }, [])

  return {
    status,
    loading,
    error,
    start,
    submitPersonalInfo,
    submitGoalsMotivation,
    submitSchedule,
    setupPersonality,
    complete,
    refreshStatus: getStatus
  }
}

/**
 * Hook for AI insights and recommendations
 */
export function useAIInsights() {
  const [insights, setInsights] = useState<any>(null)
  const [trends, setTrends] = useState<any>(null)
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInsights = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiService.getInsights()
      setInsights(data)
      return data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchTrends = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiService.getPerformanceTrends()
      setTrends(data)
      return data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchRecommendations = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiService.getRecommendations()
      setRecommendations(data)
      return data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [insightsData, trendsData, recommendationsData] = await Promise.all([
        aiService.getInsights(),
        aiService.getPerformanceTrends(),
        aiService.getRecommendations()
      ])
      setInsights(insightsData)
      setTrends(trendsData)
      setRecommendations(recommendationsData)
      return { insights: insightsData, trends: trendsData, recommendations: recommendationsData }
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    insights,
    trends,
    recommendations,
    loading,
    error,
    fetchInsights,
    fetchTrends,
    fetchRecommendations,
    fetchAll
  }
}

/**
 * Hook for advanced quest features
 */
export function useAdvancedQuests() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateQuests = useCallback(async (type: 'daily' | 'weekly' | 'monthly' | 'yearly', options?: any) => {
    setLoading(true)
    setError(null)
    try {
      const quests = await advancedQuestService.generateQuests({
        quest_type: type,
        count: options?.count || 3,
        ...options
      })
      return quests
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getSchedules = useCallback(async () => {
    try {
      const schedules = await advancedQuestService.getSchedules()
      return schedules
    } catch (err: any) {
      setError(err.message)
      throw err
    }
  }, [])

  const setupSchedule = useCallback(async (preferences: any) => {
    setLoading(true)
    setError(null)
    try {
      const result = await advancedQuestService.setupSchedule(preferences)
      return result
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getAnalytics = useCallback(async (days: number = 30) => {
    setLoading(true)
    setError(null)
    try {
      const analytics = await advancedQuestService.getAnalytics(days)
      return analytics
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const submitFeedback = useCallback(async (feedback: any) => {
    try {
      const result = await advancedQuestService.submitFeedback(feedback)
      return result
    } catch (err: any) {
      setError(err.message)
      throw err
    }
  }, [])

  return {
    loading,
    error,
    generateQuests,
    getSchedules,
    setupSchedule,
    getAnalytics,
    submitFeedback
  }
}
