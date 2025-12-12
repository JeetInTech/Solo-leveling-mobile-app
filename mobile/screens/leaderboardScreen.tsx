import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import LinearGradient from 'react-native-linear-gradient'
import api from '../lib/api'
import { LeaderboardEntry } from '../types'
import { LeaderboardEntryCard, BottomNav } from '../components'
import { COLORS, ICONS } from '../theme'

type NavigationProp = NativeStackNavigationProp<any>;

export default function LeaderboardScreen() {
  const navigation = useNavigation<NavigationProp>();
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
        {/* Rank 2 - Silver */}
        <View style={[styles.podiumItem, styles.podiumRank2]}>
          <LinearGradient
            colors={['rgba(192, 192, 192, 0.3)', 'rgba(169, 169, 169, 0.1)']}
            style={styles.podiumAvatar}
          >
            <Text style={styles.avatarText}>{top3[1]?.username.charAt(0).toUpperCase()}</Text>
          </LinearGradient>
          <Text style={styles.rankLabel}>◈ 2 ◈</Text>
          <View style={[styles.podiumBase, styles.podiumSilver]}>
            <Text style={styles.podiumUsername} numberOfLines={1}>{top3[1]?.username}</Text>
            <Text style={styles.podiumPoints}>{top3[1]?.total_points} pts</Text>
          </View>
        </View>

        {/* Rank 1 - Gold */}
        <View style={[styles.podiumItem, styles.podiumRank1]}>
          <Text style={styles.crownIcon}>♛</Text>
          <LinearGradient
            colors={[COLORS.gold, COLORS.frameGold]}
            style={[styles.podiumAvatar, styles.podiumAvatarGold]}
          >
            <Text style={styles.avatarTextGold}>{top3[0]?.username.charAt(0).toUpperCase()}</Text>
          </LinearGradient>
          <Text style={[styles.rankLabel, styles.rankLabelGold]}>◈ 1 ◈</Text>
          <LinearGradient
            colors={[COLORS.gold + '40', COLORS.frameGold + '20']}
            style={[styles.podiumBase, styles.podiumGold]}
          >
            <Text style={[styles.podiumUsername, styles.podiumUsernameGold]} numberOfLines={1}>{top3[0]?.username}</Text>
            <Text style={[styles.podiumPoints, styles.podiumPointsGold]}>{top3[0]?.total_points} pts</Text>
          </LinearGradient>
        </View>

        {/* Rank 3 - Bronze */}
        <View style={[styles.podiumItem, styles.podiumRank3]}>
          <LinearGradient
            colors={['rgba(205, 127, 50, 0.3)', 'rgba(184, 115, 51, 0.1)']}
            style={styles.podiumAvatar}
          >
            <Text style={styles.avatarText}>{top3[2]?.username.charAt(0).toUpperCase()}</Text>
          </LinearGradient>
          <Text style={styles.rankLabel}>◈ 3 ◈</Text>
          <View style={[styles.podiumBase, styles.podiumBronze]}>
            <Text style={styles.podiumUsername} numberOfLines={1}>{top3[2]?.username}</Text>
            <Text style={styles.podiumPoints}>{top3[2]?.total_points} pts</Text>
          </View>
        </View>
      </View>
    )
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
          <Text style={styles.title}>♛ HUNTER RANKS ♛</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Time Range Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, timeRange === 'weekly' && styles.tabActive]}
            onPress={() => setTimeRange('weekly')}
          >
            <Text style={[styles.tabText, timeRange === 'weekly' && styles.tabTextActive]}>
              WEEKLY
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, timeRange === 'monthly' && styles.tabActive]}
            onPress={() => setTimeRange('monthly')}
          >
            <Text style={[styles.tabText, timeRange === 'monthly' && styles.tabTextActive]}>
              MONTHLY
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, timeRange === 'all-time' && styles.tabActive]}
            onPress={() => setTimeRange('all-time')}
          >
            <Text style={[styles.tabText, timeRange === 'all-time' && styles.tabTextActive]}>
              ALL TIME
            </Text>
          </TouchableOpacity>
        </View>

        {/* Podium for Top 3 */}
        {renderPodium()}

        {/* Remaining Entries */}
        <View style={styles.listContainer}>
          <Text style={styles.listHeader}>◈ ALL HUNTERS ◈</Text>
          <View style={styles.entriesList}>
            {entries.slice(3).map((entry, index) => (
              <LeaderboardEntryCard key={entry.id} entry={entry} rank={index + 4} />
            ))}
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
    color: COLORS.gold,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    letterSpacing: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 25,
    backgroundColor: COLORS.cardDark,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: COLORS.electricBlue,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textDim,
    letterSpacing: 1,
  },
  tabTextActive: {
    color: COLORS.background,
  },
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 30,
    marginBottom: 20,
  },
  podiumItem: {
    alignItems: 'center',
    marginHorizontal: 8,
  },
  podiumRank1: {
    marginBottom: 20,
  },
  podiumRank2: {
    marginBottom: 10,
  },
  podiumRank3: {
    marginBottom: 0,
  },
  podiumAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: COLORS.electricBlue,
  },
  podiumAvatarGold: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: COLORS.gold,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
  avatarTextGold: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.background,
  },
  crownIcon: {
    fontSize: 32,
    color: COLORS.gold,
    marginBottom: 8,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  rankLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDim,
    marginBottom: 8,
  },
  rankLabelGold: {
    fontSize: 16,
    color: COLORS.gold,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  podiumBase: {
    width: 80,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  podiumGold: {
    width: 100,
    borderColor: COLORS.gold,
    borderWidth: 2,
  },
  podiumSilver: {
    backgroundColor: 'rgba(192, 192, 192, 0.1)',
    borderColor: 'rgba(192, 192, 192, 0.3)',
  },
  podiumBronze: {
    backgroundColor: 'rgba(205, 127, 50, 0.1)',
    borderColor: 'rgba(205, 127, 50, 0.3)',
  },
  podiumUsername: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textWhite,
    marginBottom: 4,
  },
  podiumUsernameGold: {
    fontSize: 13,
    color: COLORS.gold,
  },
  podiumPoints: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.electricBlue,
  },
  podiumPointsGold: {
    fontSize: 15,
    color: COLORS.gold,
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  listHeader: {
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
  entriesList: {
    gap: 10,
  },
})
