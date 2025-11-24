import { StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  inputContainer: {
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.md,
  },
  input: {
    fontSize: TYPOGRAPHY.base,
    color: COLORS.textWhite,
    minHeight: 50,
  },
  inputFocused: {
    borderColor: COLORS.primaryGlow,
  },
  optionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  optionButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  optionButtonSelected: {
    borderColor: COLORS.primaryGlow,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
  },
  optionText: {
    fontSize: TYPOGRAPHY.sm,
    color: COLORS.textDim,
  },
  optionTextSelected: {
    color: COLORS.textWhite,
    fontWeight: TYPOGRAPHY.semibold,
  },
})
