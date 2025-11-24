import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useLocalSearchParams, router } from 'expo-router'
import { COLORS, ICONS } from '../../theme'
import { GlowButton } from '../../components'
import api from '../../lib/api'
import { StyleSheet } from 'react-native'

interface Quest {
  id: string
  title: string
  description: string
  reward_points: number
  difficulty: number
  target_duration_sec: number
  status: string
  stat_target: string
}

export default function QuestDetailScreen() {
  const { id } = useLocalSearchParams()
  const [quest, setQuest] = useState<Quest | null>(null)
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)

  useEffect(() => {
    loadQuest()
  }, [id])

  const loadQuest = async () => {
    try {
      const response = await api.get(`/quests/${id}`)
      setQuest(response.data)
    } catch (error) {
      console.error('Failed to load quest:', error)
      Alert.alert('Error', 'Failed to load quest details')
      router.back()
    } finally {
      setLoading(false)
    }
  }

  const handleStart = async () => {
    if (!quest) return
    
    setStarting(true)
    try {
      await api.post(`/quests/${quest.id}/start`)
      Alert.alert('Success', 'Quest started!', [
        { text: 'OK', onPress: () => router.back() }
      ])
    } catch (error) {
      console.error('Failed to start quest:', error)
      Alert.alert('Error', 'Failed to start quest')
    } finally {
      setStarting(false)
    }
  }

  const handleComplete = async () => {
    if (!quest) return
    
    Alert.alert(
      'Complete Quest',
      'Mark this quest as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            try {
              const response = await api.post(`/quests/${quest.id}/complete`, {
                complete_time: new Date().toISOString(),
                behavior_answers: {},
                sensors_snapshot: {}
              })
              Alert.alert(
                'Quest Completed!',
                `You earned ${response.data.points_awarded} points!`,
                [{ text: 'OK', onPress: () => router.back() }]
              )
            } catch (error) {
              console.error('Failed to complete quest:', error)
              Alert.alert('Error', 'Failed to complete quest')
            }
          }
        }
      ]
    )
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.gradientStart, COLORS.background]} style={styles.gradient}>
          <Text style={styles.loadingText}>Loading quest...</Text>
        </LinearGradient>
      </View>
    )
  }

  if (!quest) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.gradientStart, COLORS.background]} style={styles.gradient}>
          <Text style={styles.errorText}>Quest not found</Text>
        </LinearGradient>
      </View>
    )
  }

  const difficultyStars = '⭐'.repeat(quest.difficulty)
  const durationMinutes = Math.floor(quest.target_duration_sec / 60)

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.gradientStart, COLORS.background]} style={styles.gradient}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Header */}
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backIcon}>{ICONS.back}</Text>
          </TouchableOpacity>

          {/* Quest Card */}
          <View style={styles.questCard}>
            <Text style={styles.title}>{quest.title}</Text>
            <Text style={styles.description}>{quest.description}</Text>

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

            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{quest.status.toUpperCase()}</Text>
            </View>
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
                title="Complete Quest"
                onPress={handleComplete}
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
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  gradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.textWhite,
  },
  questCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(74, 144, 226, 0.3)',
    shadowColor: COLORS.primaryGlow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: COLORS.textDim,
    lineHeight: 24,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textDim,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryGlow,
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  targetLabel: {
    fontSize: 14,
    color: COLORS.textDim,
    marginRight: 8,
  },
  targetValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.secondaryGlow,
  },
  statusBadge: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.primaryGlow,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primaryGlow,
  },
  actions: {
    gap: 12,
  },
  actionButton: {
    marginBottom: 12,
  },
  completedBadge: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.5)',
    alignItems: 'center',
  },
  completedText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textDim,
    textAlign: 'center',
    marginTop: 100,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.danger,
    textAlign: 'center',
    marginTop: 100,
  },
})
