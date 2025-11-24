import { StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  avatarContainer: {
    marginBottom: SPACING.xxxl,
  },
  title: {
    fontSize: TYPOGRAPHY.xl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  moodSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.xxxl,
  },
  moodButton: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodButtonActive: {
    borderColor: COLORS.primaryGlow,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
  },
  moodEmoji: {
    fontSize: 40,
    marginBottom: SPACING.xs,
  },
  moodLabel: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textDim,
  },
  infoCard: {
    width: '100%',
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  infoLabel: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
  },
  infoValue: {
    fontSize: TYPOGRAPHY.sm,
    fontWeight: TYPOGRAPHY.semibold,
    color: COLORS.textWhite,
  },
  speakingIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: COLORS.primaryGlow,
    borderRadius: RADIUS.sm,
  },
})
