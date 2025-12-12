import React from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { COLORS } from '../theme'

type NavigationProp = NativeStackNavigationProp<any>;

export default function AnalyticsScreen() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quest Analytics</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Completion Rate</Text>
            <Text style={styles.percentage}>76%</Text>
            <Text style={styles.subtitle}>34 of 45 quests completed</Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>🔥</Text>
              <Text style={styles.statValue}>7</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>⏱️</Text>
              <Text style={styles.statValue}>45</Text>
              <Text style={styles.statLabel}>Avg Minutes</Text>
            </View>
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
  content: { padding: 20 },
  card: { backgroundColor: COLORS.cardDark, borderRadius: 16, padding: 30, marginBottom: 20, alignItems: 'center', borderWidth: 1, borderColor: COLORS.electricBlue },
  cardTitle: { fontSize: 16, color: COLORS.textDim, marginBottom: 15 },
  percentage: { fontSize: 48, fontWeight: 'bold', color: COLORS.electricBlue, marginBottom: 10 },
  subtitle: { fontSize: 14, color: COLORS.textDim },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 15 },
  statCard: { flex: 1, backgroundColor: COLORS.cardDark, borderRadius: 12, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: COLORS.violetPurple },
  statEmoji: { fontSize: 32, marginBottom: 10 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 5 },
  statLabel: { fontSize: 12, color: COLORS.textDim },
})

