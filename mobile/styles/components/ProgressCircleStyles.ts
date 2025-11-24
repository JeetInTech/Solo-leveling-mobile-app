import { StyleSheet } from 'react-native'
import { COLORS, SHADOWS, SPACING, RADIUS } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    transform: [{ rotate: '-90deg' }],
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentageText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
  labelText: {
    fontSize: 10,
    color: COLORS.textDim,
    marginTop: 2,
  },
  glowEffect: {
    ...SHADOWS.glow,
  },
})
