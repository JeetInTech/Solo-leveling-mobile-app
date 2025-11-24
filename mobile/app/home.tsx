import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Animated, StyleSheet, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import api from '../lib/api'
import { Stats, Quest } from '../types'
import { AnimatedAIFace, StatBar, QuestCard, PhaseBadge, GlowButton, SystemNotification, LevelUpNotification } from '../components'
import { COLORS, ICONS } from '../theme'

const { width } = Dimensions.get('window')

export default function HomeScreen() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [quests, setQuests] = useState<Quest[]>([])
  const [loading, setLoading] = useState(true)
  const [showWelcome, setShowWelcome] = useState(false)
  const [showLevelUp, setShowLevelUp] = useState(false)
  const [newLevel, setNewLevel] = useState(1)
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
      const prevLevel = stats?.level
      setStats(statsRes.data)
      setQuests(questsRes.data)
      
      // Check for level up
      if (prevLevel && statsRes.data.level > prevLevel) {
        setNewLevel(statsRes.data.level)
        setShowLevelUp(true)
      }
      
      // Show welcome on first load
      if (!stats) {
        setTimeout(() => setShowWelcome(true), 1000)
      }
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
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
          <ActivityIndicator size="large" color={COLORS.electricBlue} />
          <Text style={styles.loadingText}>Loading...</Text>
        </LinearGradient>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]}
        style={styles.gradient}
      >
        <ScrollView style={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>SOLO LEVELING</Text>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => router.push('/profile')}
            >
              <Text style={styles.profileIcon}>{ICONS.user}</Text>
            </TouchableOpacity>
          </View>

          {/* AI Avatar */}
          <Animated.View style={[styles.avatarSection, { opacity: fadeAnim }]}>
            <AnimatedAIFace size={180} />
          </Animated.View>

          {/* Stats Card */}
          {stats && (
            <Animated.View style={[styles.statsCard, { opacity: fadeAnim }]}>
              <LinearGradient
                colors={['rgba(74, 144, 226, 0.15)', 'rgba(15, 22, 60, 0.8)']}
                style={styles.statsGradient}
              >
                <View style={styles.levelContainer}>
                  <Text style={styles.levelLabel}>LEVEL</Text>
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
                    color={COLORS.electricBlue}
                  />
                </View>

                <Text style={styles.pointsText}>
                  {ICONS.diamond} {stats.total_points.toLocaleString()} Points
                </Text>
              </LinearGradient>
            </Animated.View>
          )}

          {/* Quests Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{ICONS.quest} DAILY QUESTS</Text>
          </View>

          {quests.length === 0 ? (
            <View style={styles.emptyState}>
              <LinearGradient
                colors={['rgba(168, 85, 247, 0.1)', 'rgba(15, 22, 60, 0.8)']}
                style={styles.emptyCard}
              >
                <Text style={styles.emptyIcon}>{ICONS.scroll}</Text>
                <Text style={styles.emptyText}>
                  No quests available
                </Text>
                <Text style={styles.emptySubtext}>
                  Generate your daily challenges!
                </Text>
                <GlowButton
                  title="Generate Quests"
                  onPress={handleGenerateQuests}
                  style={styles.generateButton}
                />
              </LinearGradient>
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

        {/* Navigation Bar */}
        <LinearGradient
          colors={['rgba(15, 22, 60, 0.95)', 'rgba(10, 10, 30, 0.98)']}
          style={styles.navBar}
        >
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
        </LinearGradient>
      </LinearGradient>

      {/* System Notifications */}
      <SystemNotification
        visible={showWelcome}
        onClose={() => setShowWelcome(false)}
        title="ALARM"
        message="[THE SYSTEM WILL HELP THE PLAYER'S GROWTH.]"
        highlightText="PLAYER"
        highlightColor={COLORS.textGreen}
      />

      <LevelUpNotification
        visible={showLevelUp}
        onClose={() => setShowLevelUp(false)}
        newLevel={newLevel}
        isFastLevel={false}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
  },
  loadingText: {
    color: COLORS.textWhite,
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    letterSpacing: 3,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.glassBackground,
    borderWidth: 2,
    borderColor: COLORS.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    fontSize: 22,
    color: COLORS.textWhite,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 30,
  },
  statsCard: {
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: COLORS.electricBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
  statsGradient: {
    padding: 20,
    borderWidth: 1.5,
    borderColor: COLORS.electricBlue,
    borderRadius: 16,
  },
  levelContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  levelLabel: {
    fontSize: 14,
    color: COLORS.textDim,
    letterSpacing: 2,
    marginBottom: 8,
  },
  level: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.frameGold,
    textShadowColor: COLORS.frameGold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  phaseContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  progressBarContainer: {
    marginBottom: 15,
  },
  pointsText: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 1,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    letterSpacing: 2,
  },
  emptyState: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  emptyCard: {
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.violetPurple,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.textWhite,
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textDim,
    textAlign: 'center',
    marginBottom: 24,
  },
  generateButton: {
    width: '100%',
  },
  questsList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  navBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.electricBlue,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  navIcon: {
    fontSize: 24,
    color: COLORS.textDim,
    marginBottom: 4,
  },
  navIconActive: {
    color: COLORS.electricBlue,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  navText: {
    fontSize: 11,
    color: COLORS.textDim,
    fontWeight: '600',
  },
  navTextActive: {
    color: COLORS.electricBlue,
  },
})
