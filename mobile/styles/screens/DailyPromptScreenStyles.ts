import { StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xxxl,
  },
  questionNumber: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
    marginBottom: SPACING.xl,
    textAlign: 'center',
  },
  questionText: {
    fontSize: TYPOGRAPHY.xl,
    fontWeight: TYPOGRAPHY.semibold,
    color: COLORS.textWhite,
    textAlign: 'center',
    marginBottom: SPACING.xxxl,
    lineHeight: TYPOGRAPHY.xl * TYPOGRAPHY.lineHeightNormal,
  },
  inputContainer: {
    marginBottom: SPACING.xl,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xl,
  },
  skipButton: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  nextButton: {
    flex: 2,
    marginLeft: SPACING.sm,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  iconOption: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOptionSelected: {
    borderColor: COLORS.primaryGlow,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
  },
  iconText: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  iconLabel: {
    fontSize: TYPOGRAPHY.xs,
    color: COLORS.textDim,
  },
})
