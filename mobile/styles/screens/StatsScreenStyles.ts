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
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: TYPOGRAPHY.xxl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
  },
  overviewCard: {
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
  },
  overviewItem: {
    alignItems: 'center',
  },
  overviewLabel: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textDim,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
  },
  overviewValue: {
    fontSize: TYPOGRAPHY.xl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
  },
  progressContainer: {
    marginTop: SPACING.md,
  },
  statsSection: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.lg,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    marginBottom: SPACING.md,
  },
  statsList: {
    gap: SPACING.md,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.lg,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primaryGlow,
  },
  toggleText: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
  },
  toggleTextActive: {
    color: COLORS.textWhite,
    fontWeight: TYPOGRAPHY.semibold,
  },
  graphContainer: {
    marginBottom: SPACING.xl,
  },
})
