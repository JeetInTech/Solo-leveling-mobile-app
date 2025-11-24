import { StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  icon: {
    fontSize: 20,
    color: COLORS.primaryGlow,
  },
  contentContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  title: {
    fontSize: TYPOGRAPHY.md,
    fontWeight: TYPOGRAPHY.semibold,
    color: COLORS.textWhite,
  },
  timestamp: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textDim,
  },
  description: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
    lineHeight: TYPOGRAPHY.sm * TYPOGRAPHY.lineHeightNormal,
  },
  levelUp: {
    borderColor: COLORS.primaryGlow,
  },
  achievement: {
    borderColor: COLORS.gold,
  },
  questComplete: {
    borderColor: COLORS.success,
  },
})
