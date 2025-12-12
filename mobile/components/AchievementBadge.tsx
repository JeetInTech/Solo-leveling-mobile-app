import React from 'react'
import { View, Text } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { styles } from '../styles/components/AchievementBadgeStyles'
import { COLORS, ACHIEVEMENT_ICONS, ACHIEVEMENT_NAMES } from '../theme'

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
  // Get the proper icon from mapping, fallback to a default
  const displayIcon = ACHIEVEMENT_ICONS[icon] || '◈'
  // Get display name, fallback to provided name
  const displayName = ACHIEVEMENT_NAMES[icon] || name
  
  return (
    <View style={[styles.badge, unlocked ? styles.badgeUnlocked : styles.badgeLocked]}>
      <LinearGradient
        colors={unlocked 
          ? ['rgba(255, 215, 0, 0.15)', 'rgba(0, 217, 255, 0.1)', 'rgba(168, 85, 247, 0.15)']
          : ['rgba(50, 50, 50, 0.3)', 'rgba(30, 30, 30, 0.3)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBackground}
      >
        <View style={styles.iconContainer}>
          <Text style={[styles.icon, unlocked && styles.iconUnlocked]}>{displayIcon}</Text>
        </View>
        <Text style={[styles.name, unlocked && styles.nameUnlocked]} numberOfLines={2}>
          {displayName}
        </Text>
        {unlocked && <View style={styles.glowOverlay} />}
      </LinearGradient>
    </View>
  )
}
