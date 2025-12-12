import React, { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { ShadowMascot } from '../types'
import { COLORS } from '../theme'

interface ShadowMascotDisplayProps {
  mascot: ShadowMascot
  size?: 'small' | 'medium' | 'large'
  showName?: boolean
  showLevel?: boolean
  onPress?: () => void
  animation?: string
}

const MASCOT_EMOJIS: Record<string, string> = {
  igris: '⚔️',
  iron: '💪',
  tank: '🛡️',
  beru: '🐜',
  bellion: '👑'
}

const MOOD_COLORS: Record<string, string> = {
  happy: COLORS.textGreen,
  proud: COLORS.frameGold,
  neutral: COLORS.electricBlue,
  concerned: COLORS.warning,
  excited: COLORS.violetPurple
}

const MASCOT_COLORS: Record<string, [string, string]> = {
  igris: ['#4A5568', '#2D3748'],
  iron: ['#718096', '#4A5568'],
  tank: ['#48BB78', '#276749'],
  beru: ['#38A169', '#22543D'],
  bellion: ['#D69E2E', '#B7791F']
}

export default function ShadowMascotDisplay({
  mascot,
  size = 'medium',
  showName = true,
  showLevel = true,
  onPress,
  animation
}: ShadowMascotDisplayProps) {
  const bounceAnim = useRef(new Animated.Value(0)).current
  const glowAnim = useRef(new Animated.Value(0.5)).current

  useEffect(() => {
    // Idle bounce animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -5,
          duration: 1000,
          useNativeDriver: true
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true
        })
      ])
    ).start()

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true
        }),
        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 1500,
          useNativeDriver: true
        })
      ])
    ).start()
  }, [])

  useEffect(() => {
    if (animation) {
      // Play specific animation based on type
      playAnimation(animation)
    }
  }, [animation])

  const playAnimation = (animationType: string) => {
    switch (animationType) {
      case 'celebrate':
        Animated.sequence([
          Animated.timing(bounceAnim, { toValue: -20, duration: 200, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: -15, duration: 150, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: 0, duration: 150, useNativeDriver: true })
        ]).start()
        break
      case 'nod_approval':
        Animated.sequence([
          Animated.timing(bounceAnim, { toValue: 5, duration: 150, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: -5, duration: 150, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: 0, duration: 150, useNativeDriver: true })
        ]).start()
        break
      default:
        break
    }
  }

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { container: 60, emoji: 28, name: 10, level: 8 }
      case 'large':
        return { container: 120, emoji: 56, name: 16, level: 12 }
      default:
        return { container: 80, emoji: 36, name: 12, level: 10 }
    }
  }

  const sizeStyles = getSizeStyles()
  const colors = MASCOT_COLORS[mascot.mascot_type] || MASCOT_COLORS.igris
  const moodColor = MOOD_COLORS[mascot.mood_state] || COLORS.electricBlue

  const Container = onPress ? TouchableOpacity : View

  return (
    <Container onPress={onPress} activeOpacity={0.8}>
      <Animated.View 
        style={[
          styles.container,
          { 
            width: sizeStyles.container, 
            height: sizeStyles.container,
            transform: [{ translateY: bounceAnim }]
          }
        ]}
      >
        <LinearGradient
          colors={colors}
          style={[styles.mascotCircle, { borderColor: moodColor }]}
        >
          <Animated.View style={{ opacity: glowAnim }}>
            <Text style={[styles.emoji, { fontSize: sizeStyles.emoji }]}>
              {MASCOT_EMOJIS[mascot.mascot_type] || '👤'}
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Mood indicator */}
        <View style={[styles.moodIndicator, { backgroundColor: moodColor }]} />

        {showLevel && (
          <View style={styles.levelBadge}>
            <Text style={[styles.levelText, { fontSize: sizeStyles.level }]}>
              Lv.{mascot.level}
            </Text>
          </View>
        )}
      </Animated.View>

      {showName && (
        <Text style={[styles.name, { fontSize: sizeStyles.name }]} numberOfLines={1}>
          {mascot.name}
        </Text>
      )}
    </Container>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: COLORS.electricBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 5,
  },
  emoji: {
    textAlign: 'center',
  },
  moodIndicator: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  levelBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.violetPurple,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.purpleGlow,
  },
  levelText: {
    color: COLORS.textWhite,
    fontWeight: 'bold',
  },
  name: {
    color: COLORS.textWhite,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 100,
  },
})
