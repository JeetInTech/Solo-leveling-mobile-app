import React from 'react'
})
  button: { marginTop: 20, width: '100%' },
  welcomeSubtitle: { fontSize: 18, color: COLORS.textDim, textAlign: 'center', marginBottom: 40, lineHeight: 26 },
  welcomeTitle: { fontSize: 36, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 20, textAlign: 'center' },
  welcomeIcon: { fontSize: 80, marginBottom: 20 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  gradient: { flex: 1 },
  container: { flex: 1, backgroundColor: COLORS.background },
const styles = StyleSheet.create({

}
  )
    </View>
      </LinearGradient>
        </View>
          />
            style={styles.button}
            variant="primary"
            onPress={handleComplete}
            title="Begin Journey"
          <GlowButton
          </Text>
            Your journey to become the strongest begins now.
            The System has chosen you.{'\n'}
          <Text style={styles.welcomeSubtitle}>
          <Text style={styles.welcomeTitle}>ARISE, HUNTER</Text>
          <Text style={styles.welcomeIcon}>⚔️</Text>
        <View style={styles.content}>
      <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
    <View style={styles.container}>
  return (

  }
    navigation.replace('Home')
  const handleComplete = () => {

  const navigation = useNavigation<NavigationProp>();
export default function OnboardingScreen() {

type NavigationProp = NativeStackNavigationProp<any>;

import { GlowButton } from '../components'
import { COLORS } from '../theme'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useNavigation } from '@react-navigation/native'
import LinearGradient from 'react-native-linear-gradient'
import { View, Text, StyleSheet } from 'react-native'

