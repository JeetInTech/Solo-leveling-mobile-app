import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { COLORS } from '../../theme'

const { width } = Dimensions.get('window')

const COMMUNICATION_STYLES = [
  {
    id: 'formal',
    label: 'Formal',
    emoji: '👔',
    desc: 'Professional and direct communication',
    preview: '"Hunter, your daily quests have been assigned. Complete them to increase your stats."'
  },
  {
    id: 'casual',
    label: 'Casual',
    emoji: '😊',
    desc: 'Friendly and relaxed tone',
    preview: '"Hey! Your quests are ready. Let\'s knock them out and level up together!"'
  },
  {
    id: 'motivational',
    label: 'Motivational',
    emoji: '🔥',
    desc: 'Inspiring and encouraging',
    preview: '"You\'re unstoppable! Each quest brings you closer to greatness. Let\'s do this!"'
  },
  {
    id: 'drill_sergeant',
    label: 'Drill Sergeant',
    emoji: '⚔️',
    desc: 'Tough and demanding',
    preview: '"Drop and give me 20! No excuses, Hunter. You want to be weak forever?"'
  },
  {
    id: 'mentor',
    label: 'Mentor',
    emoji: '🧙',
    desc: 'Wise and guiding',
    preview: '"Each challenge is an opportunity for growth. Trust the process, young Hunter."'
  },
]

const NOTIFICATION_FREQUENCIES = [
  { id: 'minimal', label: 'Minimal', desc: 'Only critical updates' },
  { id: 'moderate', label: 'Moderate', desc: 'Important updates & reminders' },
  { id: 'active', label: 'Active', desc: 'Regular check-ins' },
  { id: 'maximum', label: 'Maximum', desc: 'All updates & motivation' },
]

export default function AIPersonalityScreen() {
  const [selectedStyle, setSelectedStyle] = useState('motivational')
  const [encouragementLevel, setEncouragementLevel] = useState(7)
  const [strictnessLevel, setStrictnessLevel] = useState(5)
  const [notificationFrequency, setNotificationFrequency] = useState('moderate')
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [dailyDigest, setDailyDigest] = useState(true)
  const [celebrateWins, setCelebrateWins] = useState(true)

  const handleSave = () => {
    // TODO: Save to backend
    console.log('Saving AI personality settings...')
    router.back()
  }

  const getPreviewText = () => {
    const style = COMMUNICATION_STYLES.find(s => s.id === selectedStyle)
    return style?.preview || ''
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
          <Text style={styles.headerTitle}>AI Personality</Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Communication Style */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Communication Style</Text>
            <Text style={styles.sectionDesc}>How should the AI talk to you?</Text>

            <View style={styles.stylesGrid}>
              {COMMUNICATION_STYLES.map(style => (
                <TouchableOpacity
                  key={style.id}
                  style={[
                    styles.styleCard,
                    selectedStyle === style.id && styles.styleCardSelected
                  ]}
                  onPress={() => setSelectedStyle(style.id)}
                >
                  <Text style={styles.styleEmoji}>{style.emoji}</Text>
                  <Text style={styles.styleLabel}>{style.label}</Text>
                  <Text style={styles.styleDesc}>{style.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Preview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preview</Text>
            <View style={styles.previewBox}>
              <Text style={styles.previewLabel}>[SYSTEM]</Text>
              <Text style={styles.previewText}>{getPreviewText()}</Text>
            </View>
          </View>

          {/* Encouragement Level */}
          <View style={styles.section}>
            <View style={styles.sliderHeader}>
              <Text style={styles.sectionTitle}>Encouragement Level</Text>
              <Text style={styles.sliderValue}>{encouragementLevel}/10</Text>
            </View>
            <Text style={styles.sectionDesc}>
              {encouragementLevel < 4
                ? 'Minimal encouragement'
                : encouragementLevel < 7
                ? 'Balanced approach'
                : 'Maximum motivation!'}
            </Text>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderTrack}>
                <View
                  style={[
                    styles.sliderFill,
                    { width: `${(encouragementLevel / 10) * 100}%`, backgroundColor: COLORS.electricBlue }
                  ]}
                />
              </View>
              <View style={styles.sliderButtons}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                  <TouchableOpacity
                    key={num}
                    style={[
                      styles.sliderButton,
                      encouragementLevel === num && styles.sliderButtonActive
                    ]}
                    onPress={() => setEncouragementLevel(num)}
                  >
                    <Text style={[
                      styles.sliderButtonText,
                      encouragementLevel === num && styles.sliderButtonTextActive
                    ]}>{num}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabelText}>Minimal</Text>
              <Text style={styles.sliderLabelText}>Maximum</Text>
            </View>
          </View>

          {/* Strictness Level */}
          <View style={styles.section}>
            <View style={styles.sliderHeader}>
              <Text style={styles.sectionTitle}>Strictness Level</Text>
              <Text style={styles.sliderValue}>{strictnessLevel}/10</Text>
            </View>
            <Text style={styles.sectionDesc}>
              {strictnessLevel < 4
                ? 'Lenient and flexible'
                : strictnessLevel < 7
                ? 'Balanced accountability'
                : 'Strict and demanding'}
            </Text>
            <View style={styles.sliderContainer}>
              <View style={styles.sliderTrack}>
                <View
                  style={[
                    styles.sliderFill,
                    { width: `${(strictnessLevel / 10) * 100}%`, backgroundColor: COLORS.warning }
                  ]}
                />
              </View>
              <View style={styles.sliderButtons}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                  <TouchableOpacity
                    key={num}
                    style={[
                      styles.sliderButton,
                      strictnessLevel === num && styles.sliderButtonActive
                    ]}
                    onPress={() => setStrictnessLevel(num)}
                  >
                    <Text style={[
                      styles.sliderButtonText,
                      strictnessLevel === num && styles.sliderButtonTextActive
                    ]}>{num}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabelText}>Lenient</Text>
              <Text style={styles.sliderLabelText}>Strict</Text>
            </View>
          </View>

          {/* Notification Frequency */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notification Frequency</Text>
            <Text style={styles.sectionDesc}>How often should the AI check in?</Text>

            <View style={styles.frequencyList}>
              {NOTIFICATION_FREQUENCIES.map(freq => (
                <TouchableOpacity
                  key={freq.id}
                  style={[
                    styles.frequencyOption,
                    notificationFrequency === freq.id && styles.frequencyOptionSelected
                  ]}
                  onPress={() => setNotificationFrequency(freq.id)}
                >
                  <View style={styles.frequencyContent}>
                    <Text style={styles.frequencyLabel}>{freq.label}</Text>
                    <Text style={styles.frequencyDesc}>{freq.desc}</Text>
                  </View>
                  <View style={[
                    styles.radio,
                    notificationFrequency === freq.id && styles.radioSelected
                  ]}>
                    {notificationFrequency === freq.id && (
                      <View style={styles.radioDot} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Toggle Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Features</Text>

            <View style={styles.toggleList}>
              <View style={styles.toggleItem}>
                <View style={styles.toggleContent}>
                  <Text style={styles.toggleLabel}>🎤 Voice Responses</Text>
                  <Text style={styles.toggleDesc}>AI speaks to you with voice</Text>
                </View>
                <Switch
                  value={voiceEnabled}
                  onValueChange={setVoiceEnabled}
                  trackColor={{ false: '#767577', true: COLORS.electricBlue }}
                  thumbColor={voiceEnabled ? COLORS.textWhite : '#f4f3f4'}
                />
              </View>

              <View style={styles.toggleItem}>
                <View style={styles.toggleContent}>
                  <Text style={styles.toggleLabel}>📊 Daily Digest</Text>
                  <Text style={styles.toggleDesc}>Summary of your day each evening</Text>
                </View>
                <Switch
                  value={dailyDigest}
                  onValueChange={setDailyDigest}
                  trackColor={{ false: '#767577', true: COLORS.electricBlue }}
                  thumbColor={dailyDigest ? COLORS.textWhite : '#f4f3f4'}
                />
              </View>

              <View style={styles.toggleItem}>
                <View style={styles.toggleContent}>
                  <Text style={styles.toggleLabel}>🎉 Celebrate Wins</Text>
                  <Text style={styles.toggleDesc}>Special animations for achievements</Text>
                </View>
                <Switch
                  value={celebrateWins}
                  onValueChange={setCelebrateWins}
                  trackColor={{ false: '#767577', true: COLORS.electricBlue }}
                  thumbColor={celebrateWins ? COLORS.textWhite : '#f4f3f4'}
                />
              </View>
            </View>
          </View>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              💡 Your AI companion learns from your preferences and adapts over time. These settings can be changed anytime.
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>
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
  saveButton: {
    width: 60,
    alignItems: 'flex-end',
  },
  saveButtonText: {
    color: COLORS.electricBlue,
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginBottom: 8,
  },
  sectionDesc: {
    fontSize: 14,
    color: COLORS.textDim,
    marginBottom: 15,
  },
  stylesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  styleCard: {
    width: (width - 56) / 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  styleCardSelected: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderColor: COLORS.electricBlue,
  },
  styleEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  styleLabel: {
    color: COLORS.textWhite,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  styleDesc: {
    color: COLORS.textDim,
    fontSize: 11,
    textAlign: 'center',
  },
  previewBox: {
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
    borderRadius: 12,
    padding: 16,
  },
  previewLabel: {
    color: COLORS.electricBlue,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  previewText: {
    color: COLORS.textLight,
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  sliderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sliderValue: {
    color: COLORS.electricBlue,
    fontSize: 16,
    fontWeight: 'bold',
  },
  sliderContainer: {
    marginBottom: 10,
  },
  sliderTrack: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  sliderFill: {
    height: '100%',
    borderRadius: 4,
  },
  sliderButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  sliderButton: {
    flex: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderButtonActive: {
    backgroundColor: 'rgba(74, 144, 226, 0.3)',
    borderColor: COLORS.electricBlue,
  },
  sliderButtonText: {
    color: COLORS.textDim,
    fontSize: 11,
    fontWeight: '600',
  },
  sliderButtonTextActive: {
    color: COLORS.electricBlue,
    fontWeight: 'bold',
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabelText: {
    color: COLORS.textDim,
    fontSize: 12,
  },
  frequencyList: {
    gap: 10,
  },
  frequencyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 16,
  },
  frequencyOptionSelected: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderColor: COLORS.electricBlue,
  },
  frequencyContent: {
    flex: 1,
  },
  frequencyLabel: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  frequencyDesc: {
    color: COLORS.textDim,
    fontSize: 12,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: COLORS.electricBlue,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.electricBlue,
  },
  toggleList: {
    gap: 12,
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 16,
  },
  toggleContent: {
    flex: 1,
    marginRight: 12,
  },
  toggleLabel: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  toggleDesc: {
    color: COLORS.textDim,
    fontSize: 12,
  },
  infoBox: {
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
  },
  infoText: {
    color: COLORS.textLight,
    fontSize: 13,
    lineHeight: 20,
  },
})
