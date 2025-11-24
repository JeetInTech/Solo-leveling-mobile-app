import { StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  content: {
    alignItems: 'center',
  },
  questTitle: {
    fontSize: TYPOGRAPHY.xl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  timerContainer: {
    marginVertical: SPACING.xxxl,
  },
  progressContainer: {
    width: '100%',
    marginBottom: SPACING.xl,
  },
  buttonContainer: {
    width: '100%',
    gap: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: SPACING.xl,
    paddingTop: SPACING.xl,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textDim,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: TYPOGRAPHY.lg,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.primaryGlow,
  },
  completionCard: {
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.success,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 10,
  },
  completionIcon: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  completionTitle: {
    fontSize: TYPOGRAPHY.xl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.success,
    marginBottom: SPACING.sm,
  },
  completionSubtitle: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
    textAlign: 'center',
  },
  rewardCard: {
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.lg,
    width: '100%',
    marginBottom: SPACING.lg,
  },
  rewardTitle: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
  },
  rewardValue: {
    fontSize: TYPOGRAPHY.xxl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.primaryGlow,
  },
})
