import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import api from '../lib/api'
import { Stats } from '../types'
import { StatBar } from '../components'
import { styles } from '../styles/screens/StatsScreenStyles'
import { COLORS, ICONS } from '../theme'

export default function StatsScreen() {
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
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primaryGlow} />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: COLORS.primaryGlow, fontSize: 24 }}>{ICONS.back}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Your Stats</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.overviewCard}>
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Level</Text>
              <Text style={styles.overviewValue}>{stats?.level || 0}</Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Phase</Text>
              <Text style={styles.overviewValue}>{stats?.phase || 'N/A'}</Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Points</Text>
              <Text style={styles.overviewValue}>{stats?.total_points || 0}</Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <StatBar
              label="Level Progress"
              value={(stats?.level_progress || 0) * 100}
              maxValue={100}
              color={COLORS.primaryGlow}
            />
          </View>
        </View>

        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, timeRange === 'week' && styles.toggleButtonActive]}
            onPress={() => setTimeRange('week')}
          >
            <Text style={[styles.toggleText, timeRange === 'week' && styles.toggleTextActive]}>
              Weekly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, timeRange === 'month' && styles.toggleButtonActive]}
            onPress={() => setTimeRange('month')}
          >
            <Text style={[styles.toggleText, timeRange === 'month' && styles.toggleTextActive]}>
              Monthly
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Core Stats</Text>
          <View style={styles.statsList}>
            <StatBar label="Strength" value={stats?.strength || 0} maxValue={100} />
            <StatBar label="Discipline" value={stats?.discipline || 0} maxValue={100} />
            <StatBar label="Intelligence" value={stats?.intelligence || 0} maxValue={100} />
            <StatBar label="Vitality" value={stats?.vitality || 0} maxValue={100} />
            <StatBar label="Focus" value={stats?.focus || 0} maxValue={100} />
            <StatBar label="Skill" value={stats?.skill || 0} maxValue={100} />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
