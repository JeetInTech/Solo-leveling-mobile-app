import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { Quest } from '../types'
import { ICONS, COLORS } from '../theme'

interface QuestCardProps {
  quest: Quest
  onPress?: () => void
  onComplete?: (questId: string) => void
  onStart?: (questId: string) => void
  completing?: boolean
}

export const QuestCard: React.FC<QuestCardProps> = ({
  quest,
  onPress,
  onComplete,
  onStart,
  completing = false
}) => {
  const getDifficultyLevel = () => {
    if (quest.difficulty <= 2) return { label: 'EASY', color: COLORS.success }
    if (quest.difficulty <= 4) return { label: 'MEDIUM', color: COLORS.warning }
    return { label: 'HARD', color: COLORS.danger }
  }

  const getQuestIcon = () => {
    if (quest.status === 'completed') return ICONS.complete
    if (quest.status === 'in_progress') return ICONS.fire
    return ICONS.quest
  }

  const difficulty = getDifficultyLevel()
  const isCompleted = quest.status === 'completed'
  const isActive = quest.status === 'in_progress'
  const isPending = quest.status === 'pending'

  const handleComplete = (e: any) => {
    e.stopPropagation()
    if (onComplete) onComplete(quest.id)
  }

  const handleStart = (e: any) => {
    e.stopPropagation()
    if (onStart) onStart(quest.id)
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <LinearGradient
        colors={
          isCompleted
            ? ['rgba(16, 185, 129, 0.15)', 'rgba(15, 22, 60, 0.8)']
            : isActive
            ? ['rgba(74, 144, 226, 0.2)', 'rgba(15, 22, 60, 0.9)']
            : ['rgba(168, 85, 247, 0.1)', 'rgba(15, 22, 60, 0.85)']
        }
        style={styles.gradient}
      >
        <View style={styles.header}>
          <View style={[styles.iconContainer, { borderColor: difficulty.color }]}>
            <Text style={[styles.icon, { color: difficulty.color }]}>{getQuestIcon()}</Text>
          </View>
          <View style={styles.difficultyBadge}>
            <View style={[styles.difficultyDot, { backgroundColor: difficulty.color }]} />
            <Text style={[styles.difficultyText, { color: difficulty.color }]}>{difficulty.label}</Text>
          </View>
        </View>
        <Text style={styles.title} numberOfLines={2}>{quest.title}</Text>
        {quest.description && <Text style={styles.description} numberOfLines={2}>{quest.description}</Text>}
        <View style={styles.divider} />
        <View style={styles.footer}>
          <View style={styles.rewardContainer}>
            <Text style={styles.rewardLabel}>REWARD</Text>
            <View style={styles.rewardPoints}>
              <Text style={styles.rewardValue}>{quest.reward_points}</Text>
              <Text style={styles.rewardUnit}>pts</Text>
            </View>
          </View>
          <View style={styles.actionContainer}>
            {isPending && onStart && (
              <TouchableOpacity style={styles.startButton} onPress={handleStart}>
                <Text style={styles.startButtonText}>START</Text>
              </TouchableOpacity>
            )}
            {isActive && onComplete && (
              <TouchableOpacity style={styles.completeButton} onPress={handleComplete} disabled={completing}>
                {completing ? <ActivityIndicator size="small" color={COLORS.textWhite} /> : (
                  <><Text style={styles.completeIcon}>{ICONS.checkmark}</Text><Text style={styles.completeButtonText}>COMPLETE</Text></>
                )}
              </TouchableOpacity>
            )}
            {isCompleted && (
              <View style={styles.completedBadge}>
                <Text style={styles.completedBadgeIcon}>{ICONS.checkmark}</Text>
                <Text style={styles.completedBadgeText}>DONE</Text>
              </View>
            )}
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: { marginVertical: 8, marginHorizontal: 4, borderRadius: 12, overflow: 'hidden', shadowColor: COLORS.electricBlue, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5, borderWidth: 1, borderColor: COLORS.electricBlue + '40' },
  gradient: { padding: 16, borderRadius: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  iconContainer: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.glassBackground, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 20, fontWeight: 'bold' },
  difficultyBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: 'rgba(0, 0, 0, 0.3)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  difficultyDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  difficultyText: { fontSize: 11, fontWeight: 'bold', letterSpacing: 0.5 },
  title: { fontSize: 18, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 8, letterSpacing: 0.5 },
  description: { fontSize: 13, color: COLORS.textDim, lineHeight: 18, marginBottom: 12 },
  divider: { height: 1, backgroundColor: COLORS.electricBlue, marginVertical: 12, opacity: 0.3 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rewardContainer: { flex: 1 },
  rewardLabel: { fontSize: 10, color: COLORS.textGray, letterSpacing: 1, marginBottom: 4 },
  rewardPoints: { flexDirection: 'row', alignItems: 'baseline' },
  rewardValue: { fontSize: 24, fontWeight: 'bold', color: COLORS.frameGold, marginRight: 4 },
  rewardUnit: { fontSize: 12, color: COLORS.textDim },
  actionContainer: { alignItems: 'flex-end' },
  startButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, backgroundColor: COLORS.violetPurple, borderWidth: 1, borderColor: COLORS.purpleGlow },
  startButtonText: { fontSize: 12, fontWeight: 'bold', color: COLORS.textWhite, letterSpacing: 1 },
  completeButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: COLORS.success, borderWidth: 1, borderColor: COLORS.successGlow },
  completeIcon: { fontSize: 14, color: COLORS.textWhite, marginRight: 6 },
  completeButtonText: { fontSize: 12, fontWeight: 'bold', color: COLORS.textWhite, letterSpacing: 1 },
  completedBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: 'rgba(16, 185, 129, 0.2)', borderWidth: 1, borderColor: COLORS.success },
  completedBadgeIcon: { fontSize: 14, color: COLORS.success, marginRight: 6 },
  completedBadgeText: { fontSize: 12, fontWeight: 'bold', color: COLORS.success, letterSpacing: 1 },
})
