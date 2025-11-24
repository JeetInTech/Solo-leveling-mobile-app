import { StyleSheet } from 'react-native'
import { COLORS, SHADOWS, SPACING, RADIUS } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrapper: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: COLORS.primaryGlow,
    ...SHADOWS.glow,
  },
  avatarLarge: {
    width: 200,
    height: 200,
  },
  avatarSmall: {
    width: 60,
    height: 60,
    borderWidth: 2,
  },
  phaseGlowBronze: {
    borderColor: COLORS.bronze,
    shadowColor: COLORS.bronze,
  },
  phaseGlowSilver: {
    borderColor: COLORS.silver,
    shadowColor: COLORS.silver,
  },
  phaseGlowGold: {
    borderColor: COLORS.gold,
    shadowColor: COLORS.gold,
  },
  phaseGlowMonarch: {
    borderColor: COLORS.monarch,
    shadowColor: COLORS.monarch,
  },
  phaseGlowDemigod: {
    borderColor: COLORS.demigod,
    shadowColor: COLORS.demigod,
  },
  phaseGlowGod: {
    borderColor: COLORS.god,
    shadowColor: COLORS.god,
  },
  lottieAnimation: {
    width: '100%',
    height: '100%',
  },
  eyeContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
