import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { COLORS } from '../theme'

interface TimerDisplayProps {
  remainingSeconds?: number
  totalSeconds?: number
  isActive?: boolean
  // Legacy props for backward compatibility
  seconds?: number
  label?: string
  glow?: boolean
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  remainingSeconds,
  totalSeconds,
  isActive,
  // Legacy props
  seconds,
  label = 'Time',
  glow = false,
}) => {
  // Use legacy mode if seconds prop is provided
  if (seconds !== undefined) {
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
      <View style={styles.legacyContainer}>
        <Text style={[styles.legacyTimeText, glow && styles.glowText]}>
          {formatTime(seconds)}
        </Text>
        <Text style={styles.legacyLabelText}>{label}</Text>
      </View>
    )
  }

  // New enhanced timer mode
  const formatTime = (secs: number): string => {
    const hours = Math.floor(secs / 3600)
    const minutes = Math.floor((secs % 3600) / 60)
    const seconds = secs % 60
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  const remaining = remainingSeconds || 0
  const total = totalSeconds || 0
  const progress = total > 0 ? ((total - remaining) / total) * 100 : 0
  const timeLeft = formatTime(remaining)
  const isAlmostDone = remaining <= 60 && remaining > 0
  const isDone = remaining === 0

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={
          isDone
            ? ['rgba(16, 185, 129, 0.3)', 'rgba(16, 185, 129, 0.1)']
            : isAlmostDone
            ? ['rgba(251, 191, 36, 0.3)', 'rgba(251, 191, 36, 0.1)']
            : ['rgba(74, 144, 226, 0.3)', 'rgba(74, 144, 226, 0.1)']
        }
        style={styles.gradient}
      >
        <View style={styles.header}>
          <Text style={styles.labelText}>
            {isDone ? '✓ Timer Complete' : isActive ? '⏱️ Time Remaining' : '⏸️ Timer Paused'}
          </Text>
        </View>

        <View style={styles.timerContainer}>
          <Text style={[
            styles.timer,
            isDone && styles.timerComplete,
            isAlmostDone && styles.timerWarning
          ]}>
            {timeLeft}
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarBackground}>
            <View 
              style={[
                styles.progressBarFill,
                { 
                  width: `${progress}%`,
                  backgroundColor: isDone ? COLORS.success : isAlmostDone ? COLORS.warning : COLORS.electricBlue
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>{Math.round(progress)}% Complete</Text>
        </View>

        {isDone && (
          <View style={styles.completeBadge}>
            <Text style={styles.completeText}>You can now complete the quest!</Text>
          </View>
        )}

        {isAlmostDone && !isDone && (
          <View style={styles.warningBadge}>
            <Text style={styles.warningText}>Almost there! Keep going!</Text>
          </View>
        )}
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  // Legacy styles
  legacyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  legacyTimeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    fontFamily: 'monospace',
  },
  legacyLabelText: {
    fontSize: 12,
    color: COLORS.textDim,
    marginTop: 4,
  },
  glowText: {
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  // New enhanced timer styles
  container: {
    marginVertical: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: COLORS.electricBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  gradient: {
    padding: 20,
    borderWidth: 1.5,
    borderColor: COLORS.electricBlue,
    borderRadius: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
  },
  labelText: {
    fontSize: 14,
    color: COLORS.textDim,
    fontWeight: '600',
    letterSpacing: 1,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  timer: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.electricBlue,
    fontFamily: 'monospace',
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  timerComplete: {
    color: COLORS.success,
    textShadowColor: COLORS.success,
  },
  timerWarning: {
    color: COLORS.warning,
    textShadowColor: COLORS.warning,
  },
  progressBarContainer: {
    marginTop: 8,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textDim,
    textAlign: 'center',
    marginTop: 8,
  },
  completeBadge: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  completeText: {
    fontSize: 14,
    color: COLORS.success,
    textAlign: 'center',
    fontWeight: '600',
  },
  warningBadge: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  warningText: {
    fontSize: 14,
    color: COLORS.warning,
    textAlign: 'center',
    fontWeight: '600',
  },
})
