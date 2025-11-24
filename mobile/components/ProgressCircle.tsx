import React, { useEffect, useRef } from 'react'
import { View, Text, Animated } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { styles } from '../styles/components/ProgressCircleStyles'
import { COLORS } from '../theme'

interface ProgressCircleProps {
  progress: number // 0 to 1
  size?: number
  strokeWidth?: number
  label?: string
  color?: string
}

export const ProgressCircle: React.FC<ProgressCircleProps> = ({
  progress,
  size = 100,
  strokeWidth = 8,
  label,
  color = COLORS.primaryGlow,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: progress,
      duration: 1000,
      useNativeDriver: true,
    }).start()
  }, [progress])

  const strokeDashoffset = circumference - (progress * circumference)
  const percentage = Math.round(progress * 100)

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          stroke="rgba(255,255,255,0.1)"
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <Circle
          stroke={color}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={styles.centerContent}>
        <Text style={styles.percentageText}>{percentage}%</Text>
        {label && <Text style={styles.labelText}>{label}</Text>}
      </View>
    </View>
  )
}
