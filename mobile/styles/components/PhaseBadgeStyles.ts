import { StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bronze: {
    backgroundColor: 'rgba(205, 127, 50, 0.2)',
    borderColor: COLORS.bronze,
  },
  silver: {
    backgroundColor: 'rgba(192, 192, 192, 0.2)',
    borderColor: COLORS.silver,
  },
  gold: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    borderColor: COLORS.gold,
  },
  monarch: {
    backgroundColor: 'rgba(155, 48, 255, 0.2)',
    borderColor: COLORS.monarch,
  },
  demigod: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderColor: COLORS.demigod,
  },
  god: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: COLORS.god,
  },
  text: {
    fontSize: TYPOGRAPHY.sm,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
})
