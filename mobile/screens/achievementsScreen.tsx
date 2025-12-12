import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import LinearGradient from 'react-native-linear-gradient'
import api from '../lib/api'
import { Achievement } from '../types'
import { AchievementBadge, BottomNav } from '../components'
import { COLORS, ICONS } from '../theme'

type NavigationProp = NativeStackNavigationProp<any>;

export default function AchievementScreen() {
  const navigation = useNavigation<NavigationProp>();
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
          <Text style={styles.title}>✦ ACHIEVEMENTS ✦</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Progress Card */}
        <LinearGradient
          colors={['rgba(255, 215, 0, 0.1)', 'rgba(0, 217, 255, 0.05)']}
          style={styles.progressCard}
        >
          <Text style={styles.progressTitle}>YOUR PROGRESS</Text>
          <View style={styles.progressStats}>
            <View style={styles.progressStat}>
              <Text style={[styles.progressValue, { color: COLORS.gold }]}>
                {achievements.filter(a => a.earned_at).length}
              </Text>
              <Text style={styles.progressLabel}>UNLOCKED</Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressStat}>
              <Text style={[styles.progressValue, { color: COLORS.electricBlue }]}>
                {achievements.length}
              </Text>
              <Text style={styles.progressLabel}>TOTAL</Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressStat}>
              <Text style={[styles.progressValue, { color: COLORS.violetPurple }]}>
                {achievements.length > 0 
                  ? Math.round((achievements.filter(a => a.earned_at).length / achievements.length) * 100)
                  : 0}%
              </Text>
              <Text style={styles.progressLabel}>COMPLETE</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
              ALL
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'unlocked' && styles.filterButtonActive]}
            onPress={() => setFilter('unlocked')}
          >
            <Text style={[styles.filterText, filter === 'unlocked' && styles.filterTextActive]}>
              UNLOCKED
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'locked' && styles.filterButtonActive]}
            onPress={() => setFilter('locked')}
          >
            <Text style={[styles.filterText, filter === 'locked' && styles.filterTextActive]}>
              LOCKED
            </Text>
          </TouchableOpacity>
        </View>

        {/* Achievements Grid */}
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
    color: COLORS.gold,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    letterSpacing: 2,
  },
  progressCard: {
    marginHorizontal: 0,
    marginBottom: 25,
    paddingVertical: 25,
    paddingHorizontal: 20,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: COLORS.gold,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.electricBlue,
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 2,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingBottom: 15,
  },
  progressStat: {
    flex: 1,
    alignItems: 'center',
  },
  progressDivider: {
    width: 1,
    backgroundColor: COLORS.electricBlue,
    opacity: 0.3,
    marginHorizontal: 10,
  },
  progressValue: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 5,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  progressLabel: {
    fontSize: 11,
    color: COLORS.textDim,
    fontWeight: '600',
    letterSpacing: 1,
  },
  filterContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 25,
    backgroundColor: COLORS.cardBackground,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  filterButtonActive: {
    backgroundColor: COLORS.electricBlue,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textDim,
    letterSpacing: 1,
  },
  filterTextActive: {
    color: COLORS.background,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
    gap: 15,
  },
  achievementItem: {
    width: '30%',
  },
})
