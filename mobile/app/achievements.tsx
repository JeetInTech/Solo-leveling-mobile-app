import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import api from '../lib/api'
import { Achievement } from '../types'
import { AchievementBadge } from '../components'
import { styles } from '../styles/screens/AchievementScreenStyles'
import { COLORS, ICONS } from '../theme'

export default function AchievementScreen() {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all')

  useEffect(() => {
    loadAchievements()
  }, [])

  const loadAchievements = async () => {
    try {
      const response = await api.get('/achievements/me')
      setAchievements(response.data)
    } catch (error) {
      console.error('Failed to load achievements:', error)
      setAchievements([])
    } finally {
      setLoading(false)
    }
  }

  const filteredAchievements = achievements.filter(achievement => {
    if (filter === 'unlocked') return achievement.earned_at
    if (filter === 'locked') return !achievement.earned_at
    return true
  })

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
          <Text style={styles.title}>Achievements</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Your Progress</Text>
          <View style={styles.progressStats}>
            <View style={styles.progressStat}>
              <Text style={styles.progressValue}>
                {achievements.filter(a => a.earned_at).length}
              </Text>
              <Text style={styles.progressLabel}>Unlocked</Text>
            </View>
            <View style={styles.progressStat}>
              <Text style={styles.progressValue}>{achievements.length}</Text>
              <Text style={styles.progressLabel}>Total</Text>
            </View>
            <View style={styles.progressStat}>
              <Text style={styles.progressValue}>
                {achievements.length > 0 
                  ? Math.round((achievements.filter(a => a.earned_at).length / achievements.length) * 100)
                  : 0}%
              </Text>
              <Text style={styles.progressLabel}>Complete</Text>
            </View>
          </View>
        </View>

        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'unlocked' && styles.filterButtonActive]}
            onPress={() => setFilter('unlocked')}
          >
            <Text style={[styles.filterText, filter === 'unlocked' && styles.filterTextActive]}>
              Unlocked
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'locked' && styles.filterButtonActive]}
            onPress={() => setFilter('locked')}
          >
            <Text style={[styles.filterText, filter === 'locked' && styles.filterTextActive]}>
              Locked
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.grid}>
          {filteredAchievements.map((achievement) => (
            <View key={achievement.id} style={styles.achievementItem}>
              <AchievementBadge
                name={achievement.name}
                icon={achievement.badge_id}
                unlocked={!!achievement.earned_at}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}
