import { StyleSheet } from 'react-native'
import { COLORS, SHADOWS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.soft,
  },
  rankContainer: {
    width: 50,
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  rank: {
    fontSize: TYPOGRAPHY.xl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
  },
  rankTop1: {
    color: COLORS.gold,
  },
  rankTop2: {
    color: COLORS.silver,
  },
  rankTop3: {
    color: COLORS.bronze,
  },
  crownIcon: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.full,
    marginRight: SPACING.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.primaryGlow,
  },
  infoContainer: {
    flex: 1,
  },
  username: {
    fontSize: TYPOGRAPHY.md,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    marginBottom: SPACING.xs,
  },
  levelText: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
  },
  pointsContainer: {
    alignItems: 'flex-end',
  },
  points: {
    fontSize: TYPOGRAPHY.lg,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.primaryGlow,
  },
  pointsLabel: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textDim,
    textTransform: 'uppercase',
  },
})
