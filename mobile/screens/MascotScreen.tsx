import React from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { COLORS } from '../theme'

type NavigationProp = NativeStackNavigationProp<any>;

export default function MascotScreen() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shadow Companions</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <Text style={styles.title}>🐺 Shadow Companions</Text>
          <Text style={styles.subtitle}>Your loyal shadows await...</Text>
          <View style={styles.mascotCard}>
            <Text style={styles.mascotIcon}>⚔️</Text>
            <Text style={styles.mascotName}>Igris</Text>
            <Text style={styles.mascotDesc}>Knight Commander</Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60 },
  backButton: { padding: 8 },
  backButtonText: { fontSize: 16, color: COLORS.electricBlue, fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textWhite },
  scrollView: { flex: 1 },
  content: { padding: 20, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 10, textAlign: 'center' },
  subtitle: { fontSize: 16, color: COLORS.textDim, marginBottom: 30, textAlign: 'center' },
  mascotCard: { backgroundColor: COLORS.cardDark, borderRadius: 16, padding: 30, alignItems: 'center', borderWidth: 1, borderColor: COLORS.electricBlue },
  mascotIcon: { fontSize: 64, marginBottom: 10 },
  mascotName: { fontSize: 24, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 5 },
  mascotDesc: { fontSize: 14, color: COLORS.textDim },
})

