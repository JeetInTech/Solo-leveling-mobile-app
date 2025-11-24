import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import api from '../lib/api'
import { LeaderboardEntry } from '../types'
import { LeaderboardEntryCard } from '../components'
import { styles } from '../styles/screens/LeaderboardScreenStyles'
import { COLORS, ICONS } from '../theme'

export default function LeaderboardScreen() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'weekly' | 'monthly' | 'all-time'>('weekly')

  useEffect(() => {
    loadLeaderboard()
  }, [timeRange])

  const loadLeaderboard = async () => {
    setLoading(true)
    try {
      const response = await api.get(`/leaderboard/${timeRange}`)
      setEntries(response.data)
    } catch (error) {
      console.error('Failed to load leaderboard:', error)
      setEntries([])
    } finally {
      setLoading(false)
    }
  }

  const renderPodium = () => {
    const top3 = entries.slice(0, 3)
    if (top3.length < 3) return null

    return (
      <View style={styles.podiumContainer}>
        {/* Rank 2 */}
        <View style={[styles.podiumItem, styles.podiumRank2]}>
          <View style={[styles.podiumAvatar, { backgroundColor: COLORS.silver }]}>
            <Text style={{ fontSize: 24, color: COLORS.textWhite, fontWeight: 'bold' }}>{top3[1]?.username.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.rankLabel}>2</Text>
          <View style={[styles.podiumBase, styles.podiumSilver]}>
            <Text style={styles.podiumUsername} numberOfLines={1}>{top3[1]?.username}</Text>
            <Text style={styles.podiumPoints}>{top3[1]?.total_points}</Text>
          </View>
        </View>

        {/* Rank 1 */}
        <View style={[styles.podiumItem, styles.podiumRank1]}>
          <Text style={styles.crownIcon}>{ICONS.crown}</Text>
          <View style={[styles.podiumAvatar, { backgroundColor: COLORS.gold }]}>
            <Text style={{ fontSize: 28, color: COLORS.textWhite, fontWeight: 'bold' }}>{top3[0]?.username.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.rankLabel}>1</Text>
          <View style={[styles.podiumBase, styles.podiumGold]}>
            <Text style={styles.podiumUsername} numberOfLines={1}>{top3[0]?.username}</Text>
            <Text style={styles.podiumPoints}>{top3[0]?.total_points}</Text>
          </View>
        </View>

        {/* Rank 3 */}
        <View style={[styles.podiumItem, styles.podiumRank3]}>
          <View style={[styles.podiumAvatar, { backgroundColor: COLORS.bronze }]}>
            <Text style={{ fontSize: 20, color: COLORS.textWhite, fontWeight: 'bold' }}>{top3[2]?.username.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.rankLabel}>3</Text>
          <View style={[styles.podiumBase, styles.podiumBronze]}>
            <Text style={styles.podiumUsername} numberOfLines={1}>{top3[2]?.username}</Text>
            <Text style={styles.podiumPoints}>{top3[2]?.total_points}</Text>
          </View>
        </View>
      </View>
    )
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
          <Text style={styles.title}>Leaderboard</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, timeRange === 'weekly' && styles.tabActive]}
            onPress={() => setTimeRange('weekly')}
          >
            <Text style={[styles.tabText, timeRange === 'weekly' && styles.tabTextActive]}>
              Weekly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, timeRange === 'monthly' && styles.tabActive]}
            onPress={() => setTimeRange('monthly')}
          >
            <Text style={[styles.tabText, timeRange === 'monthly' && styles.tabTextActive]}>
              Monthly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, timeRange === 'all-time' && styles.tabActive]}
            onPress={() => setTimeRange('all-time')}
          >
            <Text style={[styles.tabText, timeRange === 'all-time' && styles.tabTextActive]}>
              All Time
            </Text>
          </TouchableOpacity>
        </View>

        {renderPodium()}

        <View style={styles.listContainer}>
          <Text style={styles.listHeader}>All Hunters</Text>
          <View style={styles.entriesList}>
            {entries.slice(3).map((entry, index) => (
              <LeaderboardEntryCard key={entry.id} entry={entry} rank={index + 4} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
