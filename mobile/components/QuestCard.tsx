import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Quest } from '../types'
import { ICONS, COLORS } from '../theme'
import Svg, { Path, Circle, Rect } from 'react-native-svg'

interface QuestCardProps {
  quest: Quest
  onPress?: () => void
}

export const QuestCard: React.FC<QuestCardProps> = ({ quest, onPress }) => {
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

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Ornate border */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Rect
          x="2"
          y="2"
          width="calc(100% - 4)"
          height="calc(100% - 4)"
          stroke={isActive ? COLORS.electricBlue : COLORS.frameBorder}
          strokeWidth="1.5"
          fill="none"
          opacity="0.6"
        />
        {/* Corner accents */}
        <Circle cx="10" cy="10" r="2" fill={difficulty.color} />
        <Circle cx="calc(100% - 10)" cy="10" r="2" fill={difficulty.color} />
        <Circle cx="10" cy="calc(100% - 10)" r="2" fill={difficulty.color} />
        <Circle cx="calc(100% - 10)" cy="calc(100% - 10)" r="2" fill={difficulty.color} />
      </Svg>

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
        {/* Header with icon and difficulty */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={[styles.icon, { color: difficulty.color }]}>
              {getQuestIcon()}
            </Text>
          </View>
          
          <View style={styles.difficultyBadge}>
            <View style={[styles.difficultyDot, { backgroundColor: difficulty.color }]} />
            <Text style={[styles.difficultyText, { color: difficulty.color }]}>
              {difficulty.label}
            </Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {quest.title}
        </Text>

        {/* Description */}
        {quest.description && (
          <Text style={styles.description} numberOfLines={2}>
            {quest.description}
          </Text>
        )}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Footer with reward and status */}
        <View style={styles.footer}>
          <View style={styles.rewardContainer}>
            <Text style={styles.rewardLabel}>REWARD</Text>
            <View style={styles.rewardPoints}>
              <Text style={styles.rewardValue}>{quest.reward_points}</Text>
              <Text style={styles.rewardUnit}>pts</Text>
            </View>
          </View>

          <View style={styles.statusContainer}>
            <View style={[
              styles.statusBadge,
              isCompleted && styles.statusCompleted,
              isActive && styles.statusActive,
            ]}>
              <Text style={[
                styles.statusText,
                isCompleted && styles.statusTextCompleted,
                isActive && styles.statusTextActive,
              ]}>
                {quest.status.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Completion overlay */}
        {isCompleted && (
          <View style={styles.completedOverlay}>
            <Text style={styles.completedIcon}>{ICONS.checkmark}</Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    marginHorizontal: 4,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: COLORS.electricBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  gradient: {
    padding: 16,
    borderRadius: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.glassBackground,
    borderWidth: 1.5,
    borderColor: COLORS.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  difficultyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 13,
    color: COLORS.textDim,
    lineHeight: 18,
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.electricBlue,
    marginVertical: 12,
    opacity: 0.3,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardContainer: {
    flex: 1,
  },
  rewardLabel: {
    fontSize: 10,
    color: COLORS.textGray,
    letterSpacing: 1,
    marginBottom: 4,
  },
  rewardPoints: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  rewardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.frameGold,
    marginRight: 4,
  },
  rewardUnit: {
    fontSize: 12,
    color: COLORS.textDim,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.glassBackground,
    borderWidth: 1,
    borderColor: COLORS.textGray,
  },
  statusActive: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderColor: COLORS.electricBlue,
  },
  statusCompleted: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: COLORS.success,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textDim,
    letterSpacing: 0.5,
  },
  statusTextActive: {
    color: COLORS.electricBlue,
  },
  statusTextCompleted: {
    color: COLORS.success,
  },
  completedOverlay: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  },
  completedIcon: {
    fontSize: 20,
    color: COLORS.textWhite,
    fontWeight: 'bold',
  },
})

