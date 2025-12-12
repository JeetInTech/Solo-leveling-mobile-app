import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import LinearGradient from 'react-native-linear-gradient'
import api from '../lib/api'
import { Stats } from '../types'
import { StatBar, BottomNav, OrnateFrame } from '../components'
import { COLORS, ICONS } from '../theme'

type NavigationProp = NativeStackNavigationProp<any>;

export default function StatsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'week' | 'month'>('week')

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const response = await api.get('/stats/me')
      setStats(response.data)
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <LinearGradient colors={[COLORS.background, COLORS.backgroundDark]} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.electricBlue} />
      </LinearGradient>
    )
  }

  return (
    <LinearGradient colors={[COLORS.background, COLORS.backgroundDark]} style={styles.container}>
      <ScrollView style={styles.scrollContent} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>{ICONS.back}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>⚔ YOUR STATS ⚔</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Overview Card */}
        <LinearGradient
          colors={['rgba(0, 217, 255, 0.1)', 'rgba(168, 85, 247, 0.05)']}
          style={styles.overviewCard}
        >
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>LEVEL</Text>
              <Text style={styles.overviewValue}>{stats?.level || 0}</Text>
            </View>
            <View style={styles.overviewDivider} />
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>PHASE</Text>
              <Text style={styles.overviewValue}>{stats?.phase || 'N/A'}</Text>
            </View>
            <View style={styles.overviewDivider} />
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>POINTS</Text>
              <Text style={styles.overviewValue}>{stats?.total_points || 0}</Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <StatBar
              label="LEVEL PROGRESS"
              value={(stats?.level_progress || 0) * 100}
              maxValue={100}
              color={COLORS.electricBlue}
            />
          </View>
        </LinearGradient>

        {/* Time Range Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, timeRange === 'week' && styles.toggleButtonActive]}
            onPress={() => setTimeRange('week')}
          >
            <Text style={[styles.toggleText, timeRange === 'week' && styles.toggleTextActive]}>
              WEEKLY
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, timeRange === 'month' && styles.toggleButtonActive]}
            onPress={() => setTimeRange('month')}
          >
            <Text style={[styles.toggleText, timeRange === 'month' && styles.toggleTextActive]}>
              MONTHLY
            </Text>
          </TouchableOpacity>
        </View>

        {/* Core Stats Section */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>◈ CORE ATTRIBUTES ◈</Text>
          <View style={styles.statsList}>
            <View style={styles.statCard}>
              <StatBar label="STRENGTH" value={stats?.strength || 0} maxValue={100} color={COLORS.red} />
            </View>
            <View style={styles.statCard}>
              <StatBar label="DISCIPLINE" value={stats?.discipline || 0} maxValue={100} color={COLORS.orange} />
            </View>
            <View style={styles.statCard}>
              <StatBar label="INTELLIGENCE" value={stats?.intelligence || 0} maxValue={100} color={COLORS.electricBlue} />
            </View>
            <View style={styles.statCard}>
              <StatBar label="VITALITY" value={stats?.vitality || 0} maxValue={100} color={COLORS.green} />
            </View>
            <View style={styles.statCard}>
              <StatBar label="FOCUS" value={stats?.focus || 0} maxValue={100} color={COLORS.violetPurple} />
            </View>
            <View style={styles.statCard}>
              <StatBar label="SKILL" value={stats?.skill || 0} maxValue={100} color={COLORS.gold} />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Navigation */}
      <BottomNav />
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    fontSize: 24,
    color: COLORS.electricBlue,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.electricBlue,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    letterSpacing: 2,
  },
  overviewCard: {
    marginHorizontal: 0,
    marginBottom: 20,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: COLORS.electricBlue,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  overviewItem: {
    flex: 1,
    alignItems: 'center',
  },
  overviewDivider: {
    width: 1,
    backgroundColor: COLORS.electricBlue,
    opacity: 0.3,
  },
  overviewLabel: {
    fontSize: 11,
    color: COLORS.textDim,
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: 1,
  },
  overviewValue: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textWhite,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  progressContainer: {
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 25,
    backgroundColor: COLORS.cardDark,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleButtonActive: {
    backgroundColor: COLORS.electricBlue,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDim,
    letterSpacing: 1,
  },
  toggleTextActive: {
    color: COLORS.background,
  },
  statsSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.electricBlue,
    marginBottom: 15,
    textAlign: 'center',
    letterSpacing: 2,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  statsList: {
    gap: 16,
  },
  statCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
  },
})
