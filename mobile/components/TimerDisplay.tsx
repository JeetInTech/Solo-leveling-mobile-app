import React from 'react'
import { View, Text } from 'react-native'
import { styles } from '../styles/components/TimerDisplayStyles'

interface TimerDisplayProps {
  seconds: number
  label?: string
  glow?: boolean
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  seconds,
  label = 'Time',
  glow = false,
}) => {
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const secs = totalSeconds % 60

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.timeText, glow && styles.glowText]}>
        {formatTime(seconds)}
      </Text>
      <Text style={styles.labelText}>{label}</Text>
    </View>
  )
}
