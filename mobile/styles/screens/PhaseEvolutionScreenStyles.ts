import { StyleSheet } from 'react-native'
import { COLORS, SPACING, SHADOWS, TYPOGRAPHY } from '../../theme'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  animationContainer: {
    width: '100%',
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxxl,
  },
  glowCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    ...SHADOWS.glow,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xxxl,
  },
  phaseLabel: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  phaseTitle: {
    fontSize: TYPOGRAPHY.xxxl,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.textWhite,
    textAlign: 'center',
    marginBottom: SPACING.md,
    textShadowColor: COLORS.primaryGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  phaseDescription: {
    fontSize: TYPOGRAPHY.md,
    color: COLORS.textDim,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.md * TYPOGRAPHY.lineHeightNormal,
  },
  statsContainer: {
    width: '100%',
    backgroundColor: COLORS.glassBackground,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  statLabel: {
    fontSize: TYPOGRAPHY.base,
    color: COLORS.textDim,
  },
  statValue: {
    fontSize: TYPOGRAPHY.base,
    fontWeight: TYPOGRAPHY.bold,
    color: COLORS.primaryGlow,
  },
  continueButton: {
    width: '100%',
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primaryGlow,
  },
})
