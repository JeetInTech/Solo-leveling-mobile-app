import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Animated, StyleSheet, Dimensions, Alert } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../lib/api'
import { shadowMascots } from '../lib/aiService'
import { Stats, Quest, ShadowMascot } from '../types'
import { AnimatedAIFace, StatBar, QuestCard, PhaseBadge, GlowButton, SystemNotification, LevelUpNotification, BottomNav, ShadowMascotDisplay } from '../components'
import { COLORS, ICONS } from '../theme'

const { width } = Dimensions.get('window')

type NavigationProp = NativeStackNavigationProp<any>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [stats, setStats] = useState<Stats | null>(null)
  const [quests, setQuests] = useState<Quest[]>([])
  const [mascot, setMascot] = useState<ShadowMascot | null>(null)
  const [mascotMessage, setMascotMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showWelcome, setShowWelcome] = useState(false)
  const [showLevelUp, setShowLevelUp] = useState(false)
  const [newLevel, setNewLevel] = useState(1)
  const [completingQuest, setCompletingQuest] = useState<string | null>(null)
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
      
      // Load mascot data
      try {
        const activeMascot = await shadowMascots.getActiveMascot()
        setMascot(activeMascot)
        if (activeMascot) {
          const message = await shadowMascots.getDailyMessage()
          setMascotMessage(message)
        }
      } catch (e) {
        // Mascot features not available yet
      }
      
      // Check for level up
      if (prevLevel && statsRes.data.level > prevLevel) {
        setNewLevel(statsRes.data.level)
        setShowLevelUp(true)
      }
      
      // Show welcome alarm only once (first time user opens app)
      if (!stats) {
        const hasSeenWelcome = await AsyncStorage.getItem('hasSeenWelcome')
        if (!hasSeenWelcome) {
          setTimeout(() => setShowWelcome(true), 1000)
          await AsyncStorage.setItem('hasSeenWelcome', 'true')
        }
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

  const handleStartQuest = async (questId: string) => {
    try {
      await api.post(`/quests/${questId}/start`)
      loadData()
    } catch (error) {
      console.error('Failed to start quest:', error)
      Alert.alert('Error', 'Failed to start quest')
    }
  }

  const handleCompleteQuest = async (questId: string) => {
    setCompletingQuest(questId)
    try {
      const response = await api.post(`/quests/${questId}/complete`, {
        complete_time: new Date().toISOString(),
        behavior_answers: {},
        sensors_snapshot: {}
      })
      Alert.alert(
        'Quest Completed! ✓',
        `You earned ${response.data.points_awarded} points!`
      )
      loadData()
    } catch (error) {
      console.error('Failed to complete quest:', error)
      Alert.alert('Error', 'Failed to complete quest')
    } finally {
      setCompletingQuest(null)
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
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.profileIcon}>{ICONS.user}</Text>
            </TouchableOpacity>
          </View>

          {/* AI Avatar */}
          <Animated.View style={[styles.avatarSection, { opacity: fadeAnim }]}>
            <AnimatedAIFace size={180} />
            
            {/* Shadow Mascot */}
            {mascot && (
              <View style={styles.mascotContainer}>
                <ShadowMascotDisplay 
                  mascot={mascot} 
                  size="small"
                  showName={true}
                  showLevel={true}
                />
                {mascotMessage && (
                  <View style={styles.mascotBubble}>
                    <Text style={styles.mascotMessage} numberOfLines={2}>
                      {mascotMessage}
                    </Text>
                  </View>
                )}
              </View>
            )}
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
                  <PhaseBadge phase={stats.phase as 'bronze' | 'silver' | 'gold' | 'monarch' | 'demigod' | 'god'} />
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
            <TouchableOpacity
              style={styles.addQuestButton}
              onPress={() => navigation.navigate('CreateQuest')}
            >
              <Text style={styles.addQuestIcon}>+</Text>
            </TouchableOpacity>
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
                  onPress={() => navigation.navigate('QuestDetail', { questId: quest.id })}
                  onStart={handleStartQuest}
                  onComplete={handleCompleteQuest}
                  completing={completingQuest === quest.id}
                />
              ))}
            </View>
          )}
        </ScrollView>

        {/* Navigation Bar */}
        <BottomNav />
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
  mascotContainer: {
    position: 'absolute',
    bottom: -10,
    right: 20,
    alignItems: 'center',
  },
  mascotBubble: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderRadius: 12,
    padding: 8,
    marginTop: 8,
    maxWidth: 150,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
  },
  mascotMessage: {
    color: COLORS.textLight,
    fontSize: 10,
    textAlign: 'center',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    letterSpacing: 2,
  },
  addQuestButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.violetPurple,
    borderWidth: 1,
    borderColor: COLORS.purpleGlow,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.purpleGlow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 5,
  },
  addQuestIcon: {
    fontSize: 24,
    color: COLORS.textWhite,
    fontWeight: 'bold',
    lineHeight: 24,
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
})
