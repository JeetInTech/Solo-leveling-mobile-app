/**
 * Main API exports
 * Provides easy access to all API services and hooks
 */

// Export the comprehensive API service (recommended for new code)
export { default as apiServices } from './apiService'
export * from './apiService'

// Export the legacy aiService (for backward compatibility)
export { default as aiService } from './aiService'
export * from './aiService'

// Export React hooks
export * from './hooks/useAIFeatures'

// Export base API client
export { default as api } from './api'

/**
 * Usage Examples:
 * 
 * // Using comprehensive API services (recommended)
 * import { apiServices } from '@/lib'
 * await apiServices.ai.getInsights()
 * 
 * // Using legacy AI service (backward compatible)
 * import { aiService } from '@/lib'
 * await aiService.voiceAssistant.processInput('hello')
 * 
 * // Using React hooks
 * import { useVoiceAssistant, useShadowMascots } from '@/lib'
 * const { processInput } = useVoiceAssistant()
 */
