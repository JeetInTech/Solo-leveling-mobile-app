import { StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY, SHADOWS } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingTop: SPACING.xxxl,
    paddingBottom: SPACING.xl,
  },
  header: {
    paddingHorizontal: SPACING.lg,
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
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
  },
  tabActive: {
    borderColor: COLORS.primaryGlow,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
  },
  tabText: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
    fontWeight: TYPOGRAPHY.semibold,
  },
  tabTextActive: {
    color: COLORS.textWhite,
  },
  podiumContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },
  podiumItem: {
    alignItems: 'center',
    flex: 1,
  },
  podiumRank2: {
    height: 120,
  },
  podiumRank1: {
    height: 150,
  },
  podiumRank3: {
    height: 100,
  },
  podiumBase: {
    width: '100%',
    backgroundColor: COLORS.glassBackground,
    borderTopLeftRadius: RADIUS.md,
    borderTopRightRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  podiumGold: {
    borderColor: COLORS.gold,
    ...SHADOWS.glow,
    shadowColor: COLORS.gold,
  },
  podiumSilver: {
    borderColor: COLORS.silver,
  },
  podiumBronze: {
    borderColor: COLORS.bronze,
  },
  crownIcon: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  podiumAvatar: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.xs,
    overflow: 'hidden',
  },
  podiumUsername: {
    fontSize: TYPOGRAPHY.xs,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    marginBottom: SPACING.xs,
  },
  podiumPoints: {
    fontSize: TYPOGRAPHY.sm,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.primaryGlow,
  },
  rankLabel: {
    fontSize: TYPOGRAPHY.xl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textDim,
    marginBottom: SPACING.xs,
  },
  listContainer: {
    paddingHorizontal: SPACING.lg,
  },
  listHeader: {
    fontSize: TYPOGRAPHY.md,
    fontWeight: TYPOGRAPHY.semibold,
    color: COLORS.textWhite,
    marginBottom: SPACING.md,
  },
  entriesList: {
    gap: SPACING.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
    textAlign: 'center',
  },
})
