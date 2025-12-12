import React from 'react'
import { View, Text, Animated } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { styles } from '../styles/components/StatBarStyles'
import { COLORS } from '../theme'

interface StatBarProps {
  label: string
  value: number
  maxValue: number
  color?: string
  animated?: boolean
}

export const StatBar: React.FC<StatBarProps> = ({
  label,
  value,
  maxValue,
  color = COLORS.primaryGlow,
  animated = true,
}) => {
  const progress = Math.min(value / maxValue, 1)
  const animatedWidth = React.useRef(new Animated.Value(0)).current

  React.useEffect(() => {
    if (animated) {
      Animated.timing(animatedWidth, {
        toValue: progress,
        duration: 1000,
        useNativeDriver: false,
      }).start()
    } else {
      animatedWidth.setValue(progress)
    }
  }, [progress, animated])

  const widthInterpolated = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <View style={styles.barBackground}>
        <Animated.View
          style={[
            styles.barFill,
            styles.glowBar,
            { width: widthInterpolated },
          ]}
        >
          <LinearGradient
            colors={[color, `${color}CC`, color]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.barGradient}
          />
        </Animated.View>
      </View>
    </View>
  )
}
