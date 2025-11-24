import { StyleSheet } from 'react-native'
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  badge: {
    width: 100,
    height: 100,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.glassBackground,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
    ...SHADOWS.soft,
  },
  badgeUnlocked: {
    borderColor: COLORS.primaryGlow,
    ...SHADOWS.glow,
  },
  badgeLocked: {
    opacity: 0.4,
  },
  iconContainer: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  icon: {
    fontSize: 32,
  },
  name: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textWhite,
    textAlign: 'center',
    fontWeight: TYPOGRAPHY.semibold,
  },
  shineEffect: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
})
