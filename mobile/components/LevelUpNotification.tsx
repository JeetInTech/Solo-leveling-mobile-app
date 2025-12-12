import React, { useEffect, useRef } from 'react'
import { View, Text, Modal, Animated, StyleSheet, Dimensions } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { COLORS } from '../theme'
import { OrnateFrame } from './OrnateFrame'

const { width, height } = Dimensions.get('window')

interface LevelUpNotificationProps {
  visible: boolean
  onClose: () => void
  newLevel: number
  isFastLevel?: boolean
}

export function LevelUpNotification({
  visible,
  onClose,
  newLevel,
  isFastLevel = false,
}: LevelUpNotificationProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current
  const glowAnim = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 40,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(glowAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(glowAnim, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: true,
            }),
          ])
        ),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start()

      // Auto close after 3 seconds
      const timer = setTimeout(() => {
        onClose()
      }, 3000)

      return () => clearTimeout(timer)
    } else {
      scaleAnim.setValue(0)
      fadeAnim.setValue(0)
    }
  }, [visible])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          {/* Ornate Frame */}
          <OrnateFrame
            width={width * 0.9}
            height={isFastLevel ? 280 : 220}
            borderColor={COLORS.frameGold}
            accentColor={COLORS.electricBlue}
            thickness={3}
          />

          <LinearGradient
            colors={[
              'rgba(139, 92, 246, 0.3)',
              'rgba(15, 22, 60, 0.95)',
              'rgba(0, 0, 0, 0.98)',
            ]}
            style={styles.gradient}
          >
            {/* Level Up Badge */}
            <View style={styles.badgeContainer}>
              <LinearGradient
                colors={[COLORS.frameGold, COLORS.warning, COLORS.frameGold]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.badge}
              >
                <Text style={styles.badgeText}>⚠ LEVEL UP</Text>
              </LinearGradient>
            </View>

            {/* Main Message */}
            <View style={styles.messageContainer}>
              <Text style={styles.congratsText}>CONGRATULATIONS!</Text>
              
              <View style={styles.levelDisplay}>
                <Text style={styles.levelText}>LEVEL</Text>
                <View style={styles.levelNumberContainer}>
                  <Animated.Text
                    style={[
                      styles.levelNumber,
                      {
                        opacity: glowAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.7, 1],
                        }),
                      },
                    ]}
                  >
                    {newLevel}
                  </Animated.Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.achievedText}>LEVEL UP ACHIEVED</Text>
              
              {isFastLevel && (
                <View style={styles.watchingContainer}>
                  <Text style={styles.watchingText}>
                    THE <Text style={styles.watchingHighlight}>DEV GODS</Text> ARE WATCHING YOU
                  </Text>
                  <Text style={styles.watchingSubtext}>Rapid progression detected...</Text>
                </View>
              )}
            </View>

            {/* Bottom Pattern */}
            <View style={styles.bottomPattern}>
              <View style={styles.patternLine} />
              <View style={[styles.patternDot, { marginHorizontal: 10 }]} />
              <View style={styles.patternLine} />
            </View>
          </LinearGradient>

          {/* Animated glow effect */}
          <Animated.View
            style={[
              styles.glowEffect,
              {
                opacity: glowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 0.6],
                }),
              },
            ]}
          />
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width * 0.9,
    position: 'relative',
  },
  gradient: {
    borderRadius: 12,
    padding: 30,
    paddingVertical: 35,
  },
  badgeContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  badge: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: COLORS.frameGold,
    shadowColor: COLORS.frameGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  badgeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.backgroundDark,
    letterSpacing: 3,
    textAlign: 'center',
  },
  messageContainer: {
    alignItems: 'center',
  },
  congratsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    letterSpacing: 2,
    marginBottom: 15,
  },
  levelDisplay: {
    alignItems: 'center',
    marginVertical: 15,
  },
  levelText: {
    fontSize: 16,
    color: COLORS.textDim,
    letterSpacing: 2,
    marginBottom: 8,
  },
  levelNumberContainer: {
    backgroundColor: COLORS.glassBackground,
    borderWidth: 2,
    borderColor: COLORS.frameGold,
    borderRadius: 50,
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.frameGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 15,
    elevation: 8,
  },
  levelNumber: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.frameGold,
  },
  divider: {
    width: '60%',
    height: 1,
    backgroundColor: COLORS.electricBlue,
    marginVertical: 15,
    opacity: 0.6,
  },
  achievedText: {
    fontSize: 14,
    color: COLORS.textLight,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  watchingContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.dangerGlow,
    alignItems: 'center',
  },
  watchingText: {
    fontSize: 14,
    color: COLORS.textWhite,
    textAlign: 'center',
    letterSpacing: 1,
    fontWeight: '600',
  },
  watchingHighlight: {
    color: COLORS.danger,
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 2,
  },
  watchingSubtext: {
    fontSize: 11,
    color: COLORS.textDim,
    marginTop: 5,
    fontStyle: 'italic',
  },
  bottomPattern: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  patternLine: {
    width: 60,
    height: 1,
    backgroundColor: COLORS.electricBlue,
    opacity: 0.5,
  },
  patternDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.electricBlue,
  },
  glowEffect: {
    position: 'absolute',
    top: -15,
    left: -15,
    right: -15,
    bottom: -15,
    borderRadius: 16,
    backgroundColor: COLORS.frameGold,
    zIndex: -1,
  },
})
