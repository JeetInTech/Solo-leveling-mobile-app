import React, { useEffect, useRef } from 'react'
import { View, Animated, StyleSheet } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { COLORS } from '../theme'
import Svg, { Circle, Path, G } from 'react-native-svg'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

interface AnimatedAIFaceProps {
  size?: number
}

export function AnimatedAIFace({ size = 200 }: AnimatedAIFaceProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current
  const glowAnim = useRef(new Animated.Value(0)).current
  const rotateAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Pulsing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start()

    // Glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start()

    // Rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start()
  }, [])

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  })

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Outer rotating glow rings */}
      <Animated.View
        style={[
          styles.outerRing,
          {
            width: size * 1.3,
            height: size * 1.3,
            transform: [{ rotate }],
            opacity: glowOpacity,
          },
        ]}
      >
        <View style={[styles.ring, { borderColor: COLORS.electricBlue }]} />
      </Animated.View>

      <Animated.View
        style={[
          styles.outerRing,
          {
            width: size * 1.2,
            height: size * 1.2,
            transform: [{ rotate: rotate }],
            opacity: 0.5,
          },
        ]}
      >
        <View style={[styles.ring, { borderColor: COLORS.violetPurple }]} />
      </Animated.View>

      {/* Main AI face circle */}
      <Animated.View
        style={[
          styles.faceContainer,
          {
            width: size,
            height: size,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <LinearGradient
          colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.darkPurple]}
          style={styles.gradient}
        >
          <View style={styles.glowCircle}>
            <Svg width={size} height={size} viewBox="0 0 200 200">
              {/* Outer glow circle */}
              <Circle
                cx="100"
                cy="100"
                r="95"
                stroke={COLORS.electricBlue}
                strokeWidth="2"
                fill="none"
                opacity="0.6"
              />
              
              {/* AI Face - Circuit pattern */}
              <G opacity="0.9">
                {/* Center core */}
                <Circle cx="100" cy="100" r="20" fill={COLORS.electricBlue} opacity="0.3" />
                <Circle cx="100" cy="100" r="15" fill={COLORS.blueGlow} opacity="0.5" />
                <Circle cx="100" cy="100" r="8" fill={COLORS.textWhite} />
                
                {/* Circuit lines radiating out */}
                <Path
                  d="M 100 100 L 100 50 M 100 50 L 120 40 M 100 50 L 80 40"
                  stroke={COLORS.electricBlue}
                  strokeWidth="2"
                  fill="none"
                />
                <Circle cx="120" cy="40" r="4" fill={COLORS.blueGlow} />
                <Circle cx="80" cy="40" r="4" fill={COLORS.blueGlow} />
                
                <Path
                  d="M 100 100 L 100 150 M 100 150 L 120 160 M 100 150 L 80 160"
                  stroke={COLORS.violetPurple}
                  strokeWidth="2"
                  fill="none"
                />
                <Circle cx="120" cy="160" r="4" fill={COLORS.purpleGlow} />
                <Circle cx="80" cy="160" r="4" fill={COLORS.purpleGlow} />
                
                <Path
                  d="M 100 100 L 150 100 M 150 100 L 160 120 M 150 100 L 160 80"
                  stroke={COLORS.royalPurple}
                  strokeWidth="2"
                  fill="none"
                />
                <Circle cx="160" cy="120" r="4" fill={COLORS.purpleGlow} />
                <Circle cx="160" cy="80" r="4" fill={COLORS.purpleGlow} />
                
                <Path
                  d="M 100 100 L 50 100 M 50 100 L 40 120 M 50 100 L 40 80"
                  stroke={COLORS.electricBlue}
                  strokeWidth="2"
                  fill="none"
                />
                <Circle cx="40" cy="120" r="4" fill={COLORS.blueGlow} />
                <Circle cx="40" cy="80" r="4" fill={COLORS.blueGlow} />

                {/* Diagonal connections */}
                <Path
                  d="M 100 100 L 140 60"
                  stroke={COLORS.blueGlow}
                  strokeWidth="1.5"
                  fill="none"
                  opacity="0.7"
                />
                <Circle cx="140" cy="60" r="3" fill={COLORS.electricBlue} />
                
                <Path
                  d="M 100 100 L 60 60"
                  stroke={COLORS.purpleGlow}
                  strokeWidth="1.5"
                  fill="none"
                  opacity="0.7"
                />
                <Circle cx="60" cy="60" r="3" fill={COLORS.violetPurple} />
                
                <Path
                  d="M 100 100 L 140 140"
                  stroke={COLORS.violetPurple}
                  strokeWidth="1.5"
                  fill="none"
                  opacity="0.7"
                />
                <Circle cx="140" cy="140" r="3" fill={COLORS.purpleGlow} />
                
                <Path
                  d="M 100 100 L 60 140"
                  stroke={COLORS.blueGlow}
                  strokeWidth="1.5"
                  fill="none"
                  opacity="0.7"
                />
                <Circle cx="60" cy="140" r="3" fill={COLORS.electricBlue} />
              </G>
            </Svg>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Pulsing glow effect */}
      <Animated.View
        style={[
          styles.pulseGlow,
          {
            width: size * 1.4,
            height: size * 1.4,
            opacity: glowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.1, 0.3],
            }),
          },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerRing: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ring: {
    width: '100%',
    height: '100%',
    borderRadius: 1000,
    borderWidth: 1,
  },
  faceContainer: {
    borderRadius: 1000,
    overflow: 'hidden',
    shadowColor: COLORS.electricBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  gradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowCircle: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseGlow: {
    position: 'absolute',
    borderRadius: 1000,
    backgroundColor: COLORS.blueGlow,
  },
})
