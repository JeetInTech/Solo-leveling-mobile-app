import React from 'react'
import { View, Text } from 'react-native'
import { styles } from '../styles/components/AchievementBadgeStyles'

interface AchievementBadgeProps {
  name: string
  icon: string
  unlocked: boolean
  onPress?: () => void
}

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  name,
  icon,
  unlocked,
}) => {
  return (
    <View style={[styles.badge, unlocked ? styles.badgeUnlocked : styles.badgeLocked]}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={styles.name} numberOfLines={2}>
        {name}
      </Text>
    </View>
  )
}
