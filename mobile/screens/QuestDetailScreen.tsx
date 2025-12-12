import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useRoute, useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack'
import { COLORS, ICONS } from '../theme'
import { GlowButton, TimerDisplay } from '../components'
import api from '../lib/api'
import { StyleSheet } from 'react-native'

type NavigationProp = NativeStackNavigationProp<any>;

interface Quest {
  id: string
  title: string
  description: string
  reward_points: number
  difficulty: number
  target_duration_sec: number
  status: string
  stat_target: string
  ai_generated_details?: {
    motivational_text: string
    detailed_description: string
    tips: string[]
    benefits: string[]
  }
}

export default function QuestDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<NavigationProp>();
  const { questId } = route.params || {};
  const [quest, setQuest] = useState<Quest | null>(null)
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [generatingDetails, setGeneratingDetails] = useState(false)

  // Timer state
  const [timerActive, setTimerActive] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(0)
  const [startTime, setStartTime] = useState<Date | null>(null)

  useEffect(() => {
    if (questId) {
      loadQuest()
    }
  }, [questId])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (timerActive && remainingSeconds > 0) {
      interval = setInterval(() => {
        setRemainingSeconds(prev => {
          if (prev <= 1) {
            setTimerActive(false)
            Alert.alert('Timer Complete!', 'You can now complete the quest.')
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [timerActive, remainingSeconds])

  const loadQuest = async () => {
    try {
      const response = await api.get(`/quests/${questId}`)
      const questData = response.data

      // Generate AI details if not already present
      if (!questData.ai_generated_details) {
        setGeneratingDetails(true)
        try {
          const detailsResponse = await api.post(`/quests/${questId}/generate-details`)
          questData.ai_generated_details = detailsResponse.data.details
        } catch (error) {
          console.error('Failed to generate AI details:', error)
          // Provide fallback details
          questData.ai_generated_details = {
            motivational_text: 'Every quest is a step toward becoming stronger!',
            detailed_description: questData.description || 'Complete this quest to earn rewards and level up.',
            tips: ['Stay focused', 'Take your time', 'Do your best'],
            benefits: ['Gain experience', 'Improve skills', 'Level up']
          }
        } finally {
          setGeneratingDetails(false)
        }
      }

      setQuest(questData)
    } catch (error) {
      console.error('Failed to load quest:', error)
      Alert.alert('Error', 'Failed to load quest details')
      navigation.goBack()
    } finally {
      setLoading(false)
    }
  }

  const handleStart = async () => {
    if (!quest) return

    setStarting(true)
    try {
      await api.post(`/quests/${quest.id}/start`)

      // Start timer if quest has duration requirement
      if (quest.target_duration_sec > 0) {
        setRemainingSeconds(quest.target_duration_sec)
        setTimerActive(true)
        setStartTime(new Date())
      }

      // Update quest status locally
      setQuest({ ...quest, status: 'in_progress' })

      Alert.alert('Success', 'Quest started! Good luck!')
    } catch (error) {
      console.error('Failed to start quest:', error)
      Alert.alert('Error', 'Failed to start quest')
    } finally {
      setStarting(false)
    }
  }

  const handleComplete = async () => {
    if (!quest) return

    // Check if timer is still running
    if (timerActive && remainingSeconds > 0) {
      Alert.alert(
        'Not Yet!',
        'You are cheating yourself. Complete the full duration to earn the reward.',
        [{ text: 'OK', style: 'cancel' }]
      )
      return
    }

    setCompleting(true)
    try {
      const response = await api.post(`/quests/${quest.id}/complete`, {
        complete_time: new Date().toISOString(),
        start_time: startTime?.toISOString(),
        behavior_answers: {},
        sensors_snapshot: {}
      })

      Alert.alert(
        'Quest Completed! ✓',
        `You earned ${response.data.points_awarded} points!${response.data.combo_index > 1 ? `\n🔥 Combo x${response.data.combo_index}` : ''}${response.data.level_changed ? `\n⬆️ Level Up! Now Level ${response.data.new_level}` : ''}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      )
    } catch (error) {
      console.error('Failed to complete quest:', error)
      Alert.alert('Error', 'Failed to complete quest')
    } finally {
      setCompleting(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
          <ActivityIndicator size="large" color={COLORS.electricBlue} />
          <Text style={styles.loadingText}>Loading quest...</Text>
        </LinearGradient>
      </View>
    )
  }

  if (!quest) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
          <Text style={styles.errorText}>Quest not found</Text>
        </LinearGradient>
      </View>
    )
  }

  const difficultyStars = '⭐'.repeat(quest.difficulty)
  const durationMinutes = Math.floor(quest.target_duration_sec / 60)
  const aiDetails = quest.ai_generated_details

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Header */}
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          {/* Quest Card */}
          <View style={styles.questCard}>
            <LinearGradient
              colors={['rgba(74, 144, 226, 0.2)', 'rgba(15, 22, 60, 0.9)']}
              style={styles.cardGradient}
            >
              <Text style={styles.title}>{quest.title}</Text>

              {generatingDetails ? (
                <View style={styles.generatingContainer}>
                  <ActivityIndicator size="small" color={COLORS.electricBlue} />
                  <Text style={styles.generatingText}>Generating quest details...</Text>
                </View>
              ) : aiDetails ? (
                <>
                  <Text style={styles.motivationalText}>{aiDetails.motivational_text}</Text>
                  <Text style={styles.description}>{aiDetails.detailed_description}</Text>

                  {aiDetails.tips && aiDetails.tips.length > 0 && (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>💡 Tips:</Text>
                      {aiDetails.tips.map((tip, index) => (
                        <Text key={index} style={styles.bulletPoint}>• {tip}</Text>
                      ))}
                    </View>
                  )}

                  {aiDetails.benefits && aiDetails.benefits.length > 0 && (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>✨ Benefits:</Text>
                      {aiDetails.benefits.map((benefit, index) => (
                        <Text key={index} style={styles.bulletPoint}>• {benefit}</Text>
                      ))}
                    </View>
                  )}
                </>
              ) : (
                <Text style={styles.description}>{quest.description}</Text>
              )}

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Difficulty</Text>
                  <Text style={styles.statValue}>{difficultyStars}</Text>
                </View>

                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Reward</Text>
                  <Text style={styles.statValue}>{quest.reward_points} pts</Text>
                </View>

                {durationMinutes > 0 && (
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Duration</Text>
                    <Text style={styles.statValue}>{durationMinutes}m</Text>
                  </View>
                )}
              </View>

              {quest.stat_target && (
                <View style={styles.targetRow}>
                  <Text style={styles.targetLabel}>Target Stat:</Text>
                  <Text style={styles.targetValue}>{quest.stat_target.toUpperCase()}</Text>
                </View>
              )}

              {/* Timer Display */}
              {quest.status === 'in_progress' && quest.target_duration_sec > 0 && (
                <View style={styles.timerContainer}>
                  <TimerDisplay
                    remainingSeconds={remainingSeconds}
                    totalSeconds={quest.target_duration_sec}
                    isActive={timerActive}
                  />
                </View>
              )}

              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{quest.status.toUpperCase().replace('_', ' ')}</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            {quest.status === 'pending' && (
              <GlowButton
                title="Start Quest"
                onPress={handleStart}
                loading={starting}
                variant="primary"
                style={styles.actionButton}
              />
            )}

            {quest.status === 'in_progress' && (
              <GlowButton
                title={timerActive && remainingSeconds > 0 ? 'Complete Quest (Timer Running)' : 'Complete Quest'}
                onPress={handleComplete}
                loading={completing}
                variant="purple"
                style={styles.actionButton}
              />
            )}

            {quest.status === 'completed' && (
              <View style={styles.completedBadge}>
                <Text style={styles.completedText}>{ICONS.checkmark} Completed</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { flex: 1 },
  scrollView: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.glassBackground, alignItems: 'center', justifyContent: 'center', marginBottom: 20, borderWidth: 1, borderColor: COLORS.electricBlue },
  backIcon: { fontSize: 24, color: COLORS.textWhite, fontWeight: 'bold' },
  questCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 24, shadowColor: COLORS.electricBlue, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 8, borderWidth: 1.5, borderColor: COLORS.electricBlue },
  cardGradient: { padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 12, textShadowColor: COLORS.electricBlue, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 },
  motivationalText: { fontSize: 16, color: COLORS.frameGold, fontStyle: 'italic', marginBottom: 16, lineHeight: 22, textAlign: 'center', fontWeight: '600' },
  description: { fontSize: 16, color: COLORS.textDim, lineHeight: 24, marginBottom: 20 },
  generatingContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20 },
  generatingText: { fontSize: 14, color: COLORS.textDim, marginLeft: 10 },
  section: { marginVertical: 12, padding: 16, backgroundColor: 'rgba(74, 144, 226, 0.1)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(74, 144, 226, 0.3)' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 8 },
  bulletPoint: { fontSize: 14, color: COLORS.textLight, lineHeight: 20, marginVertical: 2 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(74, 144, 226, 0.3)', marginBottom: 16 },
  statItem: { alignItems: 'center' },
  statLabel: { fontSize: 12, color: COLORS.textDim, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.electricBlue },
  targetRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  targetLabel: { fontSize: 14, color: COLORS.textDim, marginRight: 8 },
  targetValue: { fontSize: 14, fontWeight: 'bold', color: COLORS.violetPurple },
  timerContainer: { marginVertical: 20 },
  statusBadge: { alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(74, 144, 226, 0.2)', borderWidth: 1, borderColor: COLORS.electricBlue },
  statusText: { fontSize: 12, fontWeight: 'bold', color: COLORS.electricBlue, letterSpacing: 1 },
  actions: { gap: 12 },
  actionButton: { marginBottom: 12 },
  completedBadge: { padding: 20, borderRadius: 12, backgroundColor: 'rgba(16, 185, 129, 0.2)', borderWidth: 1, borderColor: COLORS.success, alignItems: 'center' },
  completedText: { fontSize: 18, fontWeight: 'bold', color: COLORS.success },
  loadingText: { fontSize: 16, color: COLORS.textDim, textAlign: 'center', marginTop: 100 },
  errorText: { fontSize: 16, color: COLORS.danger, textAlign: 'center', marginTop: 100 },
})

