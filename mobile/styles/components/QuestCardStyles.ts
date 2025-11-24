import { StyleSheet } from 'react-native'
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.soft,
  },
  cardActive: {
    borderColor: COLORS.primaryGlow,
    ...SHADOWS.glow,
  },
  cardCompleted: {
    borderColor: COLORS.success,
    backgroundColor: 'rgba(60, 208, 125, 0.08)',
    opacity: 0.7,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  questTitle: {
    fontSize: TYPOGRAPHY.lg,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
    marginLeft: SPACING.sm,
  },
  difficultyEasy: {
    backgroundColor: 'rgba(60, 208, 125, 0.2)',
    borderColor: COLORS.success,
    borderWidth: 1,
  },
  difficultyMedium: {
    backgroundColor: 'rgba(255, 165, 0, 0.2)',
    borderColor: COLORS.warning,
    borderWidth: 1,
  },
  difficultyHard: {
    backgroundColor: 'rgba(255, 77, 77, 0.2)',
    borderColor: COLORS.danger,
    borderWidth: 1,
  },
  difficultyText: {
    fontSize: TYPOGRAPHY.xs,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    textTransform: 'uppercase',
  },
  description: {
    fontSize: TYPOGRAPHY.base,
    color: COLORS.textDim,
    marginBottom: SPACING.md,
    lineHeight: TYPOGRAPHY.base * TYPOGRAPHY.lineHeightNormal,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rewardText: {
    fontSize: TYPOGRAPHY.md,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.primaryGlow,
  },
  statusBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(163, 163, 163, 0.2)',
  },
  statusText: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
    textTransform: 'capitalize',
  },
  completedCheckmark: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
