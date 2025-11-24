import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { styles } from '../styles/components/QuestCardStyles'
import { Quest } from '../types'
import { ICONS } from '../theme'

interface QuestCardProps {
  quest: Quest
  onPress?: () => void
}

export const QuestCard: React.FC<QuestCardProps> = ({ quest, onPress }) => {
  const getDifficultyLevel = () => {
    if (quest.difficulty <= 2) return 'easy'
    if (quest.difficulty <= 4) return 'medium'
    return 'hard'
  }

  const difficultyLevel = getDifficultyLevel()
  const isCompleted = quest.status === 'completed'

  return (
    <TouchableOpacity
      style={[
        styles.card,
        quest.status === 'in_progress' && styles.cardActive,
        isCompleted && styles.cardCompleted,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.questTitle} numberOfLines={1}>
          {quest.title}
        </Text>
        <View
          style={[
            styles.difficultyBadge,
            difficultyLevel === 'easy' && styles.difficultyEasy,
            difficultyLevel === 'medium' && styles.difficultyMedium,
            difficultyLevel === 'hard' && styles.difficultyHard,
          ]}
        >
          <Text style={styles.difficultyText}>{difficultyLevel}</Text>
        </View>
      </View>

      {quest.description && (
        <Text style={styles.description} numberOfLines={2}>
          {quest.description}
        </Text>
      )}

      <View style={styles.footer}>
        <View style={styles.rewardContainer}>
          <Text style={styles.rewardText}>+{quest.reward_points} pts</Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{quest.status.replace('_', ' ')}</Text>
        </View>
      </View>

      {isCompleted && (
        <View style={styles.completedCheckmark}>
          <Text style={{ color: '#FFF', fontSize: 20 }}>{ICONS.checkmark}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}
