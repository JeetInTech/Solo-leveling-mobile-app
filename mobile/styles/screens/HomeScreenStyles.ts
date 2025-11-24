import { StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xxxl,
    paddingBottom: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: TYPOGRAPHY.xxl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.glassBackground,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  statsCard: {
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
    alignItems: 'center',
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: SPACING.sm,
  },
  levelLabel: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
    marginRight: SPACING.xs,
  },
  level: {
    fontSize: TYPOGRAPHY.xxxl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
  },
  phaseContainer: {
    marginBottom: SPACING.lg,
  },
  progressBarContainer: {
    width: '100%',
    marginBottom: SPACING.md,
  },
  pointsText: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.lg,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
  },
  generateButton: {
    paddingVertical: SPACING.md,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  questsList: {
    marginBottom: SPACING.xl,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    backgroundColor: COLORS.background,
  },
  navItem: {
    alignItems: 'center',
    padding: SPACING.sm,
  },
  navIcon: {
    fontSize: 24,
    color: COLORS.textDim,
    marginBottom: SPACING.xs,
  },
  navIconActive: {
    color: COLORS.primaryGlow,
  },
  navText: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textDim,
  },
  navTextActive: {
    color: COLORS.primaryGlow,
  },
})
