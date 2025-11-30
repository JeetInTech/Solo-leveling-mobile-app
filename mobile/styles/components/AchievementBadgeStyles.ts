import { StyleSheet } from 'react-native'
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  badge: {
    width: 110,
    height: 120,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardBackground,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
    ...SHADOWS.soft,
  },
  badgeUnlocked: {
    borderColor: COLORS.gold,
    borderWidth: 3,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  badgeLocked: {
    opacity: 0.5,
    borderColor: 'rgba(100,100,100,0.3)',
  },
  gradientBackground: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
  },
  iconContainer: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: RADIUS.full,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  icon: {
    fontSize: 36,
  },
  iconUnlocked: {
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  name: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textDim,
    textAlign: 'center',
    fontWeight: TYPOGRAPHY.semibold,
    letterSpacing: 0.5,
  },
  nameUnlocked: {
    color: COLORS.textWhite,
    fontWeight: TYPOGRAPHY.bold,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
    letterSpacing: 1,
  },
  glowOverlay: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
    opacity: 0.3,
  },
})
