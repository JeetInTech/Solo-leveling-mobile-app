import { StyleSheet } from 'react-native'
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  button: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primaryGlow,
    backgroundColor: 'rgba(74, 144, 226, 0.15)',
    ...SHADOWS.glow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.8,
  },
  buttonText: {
    color: COLORS.textWhite,
    fontSize: TYPOGRAPHY.md,
    fontWeight: TYPOGRAPHY.bold,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  purpleVariant: {
    borderColor: COLORS.secondaryGlow,
    backgroundColor: 'rgba(160, 32, 240, 0.15)',
    ...SHADOWS.glowPurple,
  },
  successVariant: {
    borderColor: COLORS.success,
    backgroundColor: 'rgba(60, 208, 125, 0.15)',
    shadowColor: COLORS.success,
  },
  dangerVariant: {
    borderColor: COLORS.danger,
    backgroundColor: 'rgba(255, 77, 77, 0.15)',
    shadowColor: COLORS.danger,
  },
  disabled: {
    opacity: 0.4,
    borderColor: COLORS.textDim,
    shadowOpacity: 0,
  },
})
