import { StyleSheet } from 'react-native'
import { COLORS, SPACING, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: TYPOGRAPHY.xxxl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    fontVariant: ['tabular-nums'],
    letterSpacing: 2,
  },
  labelText: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
    marginTop: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  glowText: {
    textShadowColor: COLORS.primaryGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
})
