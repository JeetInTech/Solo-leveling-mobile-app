import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Dimensions, Alert } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { COLORS } from '../../theme'
import { ShadowMascotDisplay, GlowButton } from '../../components'
import { ShadowMascot } from '../../types'

const { width } = Dimensions.get('window')

const MASCOT_TYPES = [
  { type: 'igris', name: 'Igris', desc: 'Knight Commander', emoji: '⚔️' },
  { type: 'iron', name: 'Iron', desc: 'Elite Knight', emoji: '💪' },
  { type: 'tank', name: 'Tank', desc: 'Giant Warrior', emoji: '🛡️' },
  { type: 'beru', name: 'Beru', desc: 'Ant King', emoji: '🐜' },
  { type: 'bellion', name: 'Bellion', desc: 'Grand-Marshal', emoji: '👑' },
]

const QUICK_ACTIONS = [
  { id: 'greet', label: 'Greet', emoji: '👋', message: 'Hello, my shadow!' },
  { id: 'train', label: 'Train', emoji: '💪', message: 'Let\'s get stronger together!' },
  { id: 'motivate', label: 'Motivate', emoji: '🔥', message: 'Time to level up!' },
  { id: 'chat', label: 'Chat', emoji: '💬', message: 'Tell me about your day' },
]

export default function MascotScreen() {
  const [activeMascot, setActiveMascot] = useState<ShadowMascot | null>(null)
  const [allMascots, setAllMascots] = useState<ShadowMascot[]>([])
  const [customMessage, setCustomMessage] = useState('')
  const [selectedAnimation, setSelectedAnimation] = useState<string | undefined>()

  useEffect(() => {
    loadMascots()
  }, [])

  const loadMascots = async () => {
    // Mock data - replace with actual API call
    const mockMascots: ShadowMascot[] = MASCOT_TYPES.map((type, index) => ({
      id: `mascot-${index}`,
      user_id: 'user-1',
      mascot_type: type.type as any,
      name: type.name,
      level: Math.floor(Math.random() * 20) + 1,
      experience_points: Math.floor(Math.random() * 1000),
      personality_traits: {},
      abilities: ['Shadow Extract', 'Dark Blade'],
      appearance_config: {},
      mood_state: ['happy', 'proud', 'neutral', 'excited'][Math.floor(Math.random() * 4)] as any,
      last_interaction: new Date().toISOString(),
      is_active: index === 0,
    }))

    setAllMascots(mockMascots)
    setActiveMascot(mockMascots[0])
  }

  const selectMascot = (mascot: ShadowMascot) => {
    setActiveMascot(mascot)
    setSelectedAnimation('celebrate')
    setTimeout(() => setSelectedAnimation(undefined), 1000)
  }

  const handleQuickAction = (action: typeof QUICK_ACTIONS[0]) => {
    setSelectedAnimation(action.id === 'train' ? 'celebrate' : 'nod_approval')
    setTimeout(() => setSelectedAnimation(undefined), 1000)

    Alert.alert(
      `${activeMascot?.name} responds`,
      `"${getRandomResponse(action.id)}"`,
      [{ text: 'OK' }]
    )
  }

  const handleCustomMessage = () => {
    if (!customMessage.trim()) return

    setSelectedAnimation('nod_approval')
    setTimeout(() => setSelectedAnimation(undefined), 1000)

    Alert.alert(
      `${activeMascot?.name} responds`,
      `"I hear you, my liege. ${customMessage}"`,
      [{ text: 'OK' }]
    )
    setCustomMessage('')
  }

  const getRandomResponse = (actionId: string) => {
    const responses: Record<string, string[]> = {
      greet: [
        'My liege, I am ready to serve.',
        'The shadow awaits your command.',
        'Let us grow stronger together!'
      ],
      train: [
        'Yes! Let us push our limits!',
        'I sense your determination. Let\'s begin!',
        'Training makes us stronger!'
      ],
      motivate: [
        'You have what it takes to reach the top!',
        'Remember, even shadows cast light!',
        'Every step forward is a victory!'
      ],
      chat: [
        'I am always here to listen, my liege.',
        'Your words give me strength.',
        'Tell me more...'
      ]
    }

    const options = responses[actionId] || ['...']
    return options[Math.floor(Math.random() * options.length)]
  }

  if (!activeMascot) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading shadows...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shadow Companions</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Active Mascot Display */}
          <View style={styles.activeSection}>
            <Text style={styles.sectionTitle}>Active Shadow</Text>
            <View style={styles.mascotDisplay}>
              <ShadowMascotDisplay
                mascot={activeMascot}
                size="large"
                showName={true}
                showLevel={true}
                animation={selectedAnimation}
              />

              <View style={styles.mascotInfo}>
                <Text style={styles.mascotName}>{activeMascot.name}</Text>
                <Text style={styles.mascotType}>
                  {MASCOT_TYPES.find(t => t.type === activeMascot.mascot_type)?.desc}
                </Text>

                {/* Bond Level */}
                <View style={styles.bondContainer}>
                  <Text style={styles.bondLabel}>Bond Level</Text>
                  <View style={styles.bondBar}>
                    <View
                      style={[
                        styles.bondFill,
                        { width: `${(activeMascot.experience_points % 100)}%` }
                      ]}
                    />
                  </View>
                  <Text style={styles.bondText}>
                    {activeMascot.experience_points} XP
                  </Text>
                </View>

                {/* Mood State */}
                <View style={styles.moodContainer}>
                  <Text style={styles.moodLabel}>Mood: </Text>
                  <Text style={[styles.moodValue, { color: getMoodColor(activeMascot.mood_state) }]}>
                    {activeMascot.mood_state.toUpperCase()}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Quick Interactions */}
          <View style={styles.actionsSection}>
            <Text style={styles.sectionTitle}>Quick Interactions</Text>
            <View style={styles.actionsGrid}>
              {QUICK_ACTIONS.map(action => (
                <TouchableOpacity
                  key={action.id}
                  style={styles.actionButton}
                  onPress={() => handleQuickAction(action)}
                >
                  <Text style={styles.actionEmoji}>{action.emoji}</Text>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Custom Message */}
          <View style={styles.messageSection}>
            <Text style={styles.sectionTitle}>Custom Message</Text>
            <View style={styles.messageInputContainer}>
              <TextInput
                style={styles.messageInput}
                placeholder="Speak to your shadow..."
                placeholderTextColor={COLORS.textDim}
                value={customMessage}
                onChangeText={setCustomMessage}
                multiline
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleCustomMessage}
                disabled={!customMessage.trim()}
              >
                <Text style={styles.sendButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Mascot Selector */}
          <View style={styles.selectorSection}>
            <Text style={styles.sectionTitle}>Your Shadow Army</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.mascotSelector}
            >
              {allMascots.map(mascot => (
                <TouchableOpacity
                  key={mascot.id}
                  onPress={() => selectMascot(mascot)}
                  style={[
                    styles.mascotOption,
                    activeMascot.id === mascot.id && styles.mascotOptionActive
                  ]}
                >
                  <ShadowMascotDisplay
                    mascot={mascot}
                    size="medium"
                    showName={false}
                    showLevel={true}
                  />
                  <Text style={styles.mascotOptionName}>{mascot.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  )
}

const getMoodColor = (mood: string) => {
  const moodColors: Record<string, string> = {
    happy: COLORS.textGreen,
    proud: COLORS.frameGold,
    neutral: COLORS.electricBlue,
    concerned: COLORS.warning,
    excited: COLORS.violetPurple
  }
  return moodColors[mood] || COLORS.electricBlue
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 60,
  },
  backButtonText: {
    color: COLORS.textLight,
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  loadingText: {
    color: COLORS.textWhite,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
  activeSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginBottom: 15,
  },
  mascotDisplay: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  mascotInfo: {
    width: '100%',
    marginTop: 20,
    alignItems: 'center',
  },
  mascotName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginBottom: 4,
  },
  mascotType: {
    fontSize: 14,
    color: COLORS.textDim,
    marginBottom: 20,
  },
  bondContainer: {
    width: '100%',
    marginBottom: 15,
  },
  bondLabel: {
    fontSize: 12,
    color: COLORS.textDim,
    marginBottom: 6,
  },
  bondBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  bondFill: {
    height: '100%',
    backgroundColor: COLORS.electricBlue,
    borderRadius: 4,
  },
  bondText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
    textAlign: 'right',
  },
  moodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodLabel: {
    fontSize: 14,
    color: COLORS.textDim,
  },
  moodValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionsSection: {
    marginBottom: 30,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    width: (width - 56) / 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  actionEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionLabel: {
    color: COLORS.textWhite,
    fontSize: 14,
    fontWeight: '600',
  },
  messageSection: {
    marginBottom: 30,
  },
  messageInputContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  messageInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 12,
    color: COLORS.textWhite,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  sendButton: {
    backgroundColor: COLORS.electricBlue,
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: COLORS.textWhite,
    fontSize: 14,
    fontWeight: 'bold',
  },
  selectorSection: {
    marginBottom: 20,
  },
  mascotSelector: {
    flexDirection: 'row',
    gap: 15,
    paddingVertical: 10,
  },
  mascotOption: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    minWidth: 100,
  },
  mascotOptionActive: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderColor: COLORS.electricBlue,
  },
  mascotOptionName: {
    color: COLORS.textWhite,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
})
