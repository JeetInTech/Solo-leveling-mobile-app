import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Animated } from 'react-native'
import { router } from 'expo-router'
import api from '../lib/api'
import { Stats, Quest } from '../types'
import { AvatarFace, StatBar, QuestCard, PhaseBadge, GlowButton } from '../components'
import { styles } from '../styles/screens/HomeScreenStyles'
import { COLORS, ICONS } from '../theme'

export default function HomeScreen() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [quests, setQuests] = useState<Quest[]>([])
  const [loading, setLoading] = useState(true)
  const fadeAnim = React.useRef(new Animated.Value(0)).current

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (!loading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start()
    }
  }, [loading])

  const loadData = async () => {
    try {
      const [statsRes, questsRes] = await Promise.all([
        api.get('/stats/me'),
        api.get('/quests/today')
      ])
      setStats(statsRes.data)
      setQuests(questsRes.data)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateQuests = async () => {
    try {
      await api.post('/quests/assign')
      loadData()
    } catch (error) {
      console.error('Failed to generate quests:', error)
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
          <Text style={styles.title}>Solo Leveling</Text>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => router.push('/settings')}
          >
            <Text style={{ color: COLORS.textWhite }}>{ICONS.settings}</Text>
          </TouchableOpacity>
        </View>

        <Animated.View style={[styles.avatarSection, { opacity: fadeAnim }]}>
          <AvatarFace phase={stats?.phase as any} size="large" />
        </Animated.View>

        {stats && (
          <Animated.View style={[styles.statsCard, { opacity: fadeAnim }]}>
            <View style={styles.levelContainer}>
              <Text style={styles.levelLabel}>Level</Text>
              <Text style={styles.level}>{stats.level}</Text>
            </View>
            
            <View style={styles.phaseContainer}>
              <PhaseBadge phase={stats.phase as any} />
            </View>

            <View style={styles.progressBarContainer}>
              <StatBar
                label="Progress"
                value={stats.level_progress * 100}
                maxValue={100}
                color={COLORS.primaryGlow}
              />
            </View>

            <Text style={styles.pointsText}>
              {stats.total_points.toLocaleString()} Total Points
            </Text>
          </Animated.View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Quests</Text>
        </View>

        {quests.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              No quests available.{'\n'}Generate your daily quests!
            </Text>
            <GlowButton
              title="Generate Quests"
              onPress={handleGenerateQuests}
              style={styles.generateButton}
            />
          </View>
        ) : (
          <View style={styles.questsList}>
            {quests.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                onPress={() => router.push(`/quest/${quest.id}`)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.navBar}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/home')}
        >
          <Text style={[styles.navIcon, styles.navIconActive]}>{ICONS.home}</Text>
          <Text style={[styles.navText, styles.navTextActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/stats')}
        >
          <Text style={styles.navIcon}>{ICONS.stats}</Text>
          <Text style={styles.navText}>Stats</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/leaderboard')}
        >
          <Text style={styles.navIcon}>{ICONS.leaderboard}</Text>
          <Text style={styles.navText}>Ranks</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/achievements')}
        >
          <Text style={styles.navIcon}>{ICONS.achievements}</Text>
          <Text style={styles.navText}>Badges</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}
