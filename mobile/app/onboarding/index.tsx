import React, { useState } from 'react'
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, TextInput, ScrollView } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { COLORS } from '../../theme'
import { GlowButton } from '../../components'
import { onboarding } from '../../lib/aiService'

const { width } = Dimensions.get('window')

const STEPS = [
  'welcome',
  'name',
  'goals',
  'fitness',
  'motivation',
  'communication',
  'knowledge',
  'complete'
]

const GOALS = [
  { id: 'fitness', label: '💪 Physical Fitness', icon: '💪' },
  { id: 'productivity', label: '📈 Productivity', icon: '📈' },
  { id: 'learning', label: '📚 Learning & Skills', icon: '📚' },
  { id: 'discipline', label: '⏰ Daily Discipline', icon: '⏰' },
  { id: 'health', label: '🥗 Health & Wellness', icon: '🥗' },
  { id: 'mindfulness', label: '🧘 Mindfulness', icon: '🧘' },
]

const FITNESS_LEVELS = [
  { id: 'beginner', label: 'Beginner', desc: 'Just starting my journey' },
  { id: 'intermediate', label: 'Intermediate', desc: 'I exercise regularly' },
  { id: 'advanced', label: 'Advanced', desc: 'Fitness is my lifestyle' },
]

const MOTIVATION_STYLES = [
  { id: 'challenging', label: '⚔️ Challenging', desc: 'Push me to my limits' },
  { id: 'supportive', label: '🤝 Supportive', desc: 'Encourage me gently' },
  { id: 'systematic', label: '📊 Systematic', desc: 'Data-driven approach' },
  { id: 'gamified', label: '🎮 Gamified', desc: 'Make it fun and rewarding' },
]

const COMMUNICATION_STYLES = [
  { id: 'formal', label: '👔 Formal', desc: 'Professional and direct' },
  { id: 'casual', label: '😊 Casual', desc: 'Friendly and relaxed' },
  { id: 'anime_style', label: '⚡ Solo Leveling', desc: 'Like the System!' },
]

const KNOWLEDGE_LEVELS = [
  { id: 'none', label: "Never heard of it", icon: '❓' },
  { id: 'basic', label: "Know the basics", icon: '📖' },
  { id: 'fan', label: "I'm a fan!", icon: '⭐' },
  { id: 'expert', label: "Shadow Monarch!", icon: '👑' },
]

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState(0)
  const [profile, setProfile] = useState<{
    full_name: string
    primary_goals: string[]
    fitness_level: 'beginner' | 'intermediate' | 'advanced' | ''
    motivation_style: 'challenging' | 'supportive' | 'systematic' | 'gamified' | ''
    preferred_communication: 'formal' | 'casual' | 'anime_style' | ''
    solo_leveling_knowledge: 'none' | 'basic' | 'fan' | 'expert' | ''
  }>({
    full_name: '',
    primary_goals: [],
    fitness_level: '',
    motivation_style: '',
    preferred_communication: '',
    solo_leveling_knowledge: '',
  })

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const toggleGoal = (goalId: string) => {
    setProfile(prev => ({
      ...prev,
      primary_goals: prev.primary_goals.includes(goalId)
        ? prev.primary_goals.filter(g => g !== goalId)
        : [...prev.primary_goals, goalId]
    }))
  }

  const handleComplete = async () => {
    try {
      // Filter out empty string values before saving
      const profileData = {
        full_name: profile.full_name,
        primary_goals: profile.primary_goals,
        fitness_level: profile.fitness_level || undefined,
        motivation_style: profile.motivation_style || undefined,
        preferred_communication: profile.preferred_communication || undefined,
        solo_leveling_knowledge: profile.solo_leveling_knowledge || undefined,
      }
      await onboarding.saveProfile(profileData as any)
      await onboarding.completeOnboarding()
      router.replace('/home')
    } catch (error) {
      console.error('Failed to complete onboarding:', error)
      router.replace('/home')
    }
  }

  const renderStep = () => {
    switch (STEPS[currentStep]) {
      case 'welcome':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.welcomeIcon}>⚔️</Text>
            <Text style={styles.welcomeTitle}>ARISE, HUNTER</Text>
            <Text style={styles.welcomeSubtitle}>
              The System has chosen you.{'\n'}
              Your journey to become the strongest begins now.
            </Text>
            <View style={styles.systemMessage}>
              <Text style={styles.systemText}>[SYSTEM]</Text>
              <Text style={styles.systemContent}>
                Initializing player profile...{'\n'}
                Calibrating AI companion...{'\n'}
                Preparing personalized quests...
              </Text>
            </View>
          </View>
        )

      case 'name':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What should we call you, Hunter?</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.textDim}
              value={profile.full_name}
              onChangeText={(text) => setProfile(prev => ({ ...prev, full_name: text }))}
              autoCapitalize="words"
            />
            <Text style={styles.hint}>
              This name will be used by your AI companion
            </Text>
          </View>
        )

      case 'goals':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What are your goals?</Text>
            <Text style={styles.stepSubtitle}>Select all that apply</Text>
            <View style={styles.optionsGrid}>
              {GOALS.map(goal => (
                <TouchableOpacity
                  key={goal.id}
                  style={[
                    styles.optionCard,
                    profile.primary_goals.includes(goal.id) && styles.optionCardSelected
                  ]}
                  onPress={() => toggleGoal(goal.id)}
                >
                  <Text style={styles.optionIcon}>{goal.icon}</Text>
                  <Text style={styles.optionLabel}>{goal.label.split(' ').slice(1).join(' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )

      case 'fitness':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Your current fitness level?</Text>
            <View style={styles.optionsList}>
              {FITNESS_LEVELS.map(level => (
                <TouchableOpacity
                  key={level.id}
                  style={[
                    styles.listOption,
                    profile.fitness_level === level.id && styles.listOptionSelected
                  ]}
                  onPress={() => setProfile(prev => ({ ...prev, fitness_level: level.id as 'beginner' | 'intermediate' | 'advanced' }))}
                >
                  <Text style={styles.listOptionTitle}>{level.label}</Text>
                  <Text style={styles.listOptionDesc}>{level.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )

      case 'motivation':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>How should we motivate you?</Text>
            <View style={styles.optionsList}>
              {MOTIVATION_STYLES.map(style => (
                <TouchableOpacity
                  key={style.id}
                  style={[
                    styles.listOption,
                    profile.motivation_style === style.id && styles.listOptionSelected
                  ]}
                  onPress={() => setProfile(prev => ({ ...prev, motivation_style: style.id as 'challenging' | 'supportive' | 'systematic' | 'gamified' }))}
                >
                  <Text style={styles.listOptionTitle}>{style.label}</Text>
                  <Text style={styles.listOptionDesc}>{style.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )

      case 'communication':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>AI Communication Style</Text>
            <Text style={styles.stepSubtitle}>How should your AI companion talk to you?</Text>
            <View style={styles.optionsList}>
              {COMMUNICATION_STYLES.map(style => (
                <TouchableOpacity
                  key={style.id}
                  style={[
                    styles.listOption,
                    profile.preferred_communication === style.id && styles.listOptionSelected
                  ]}
                  onPress={() => setProfile(prev => ({ ...prev, preferred_communication: style.id as 'formal' | 'casual' | 'anime_style' }))}
                >
                  <Text style={styles.listOptionTitle}>{style.label}</Text>
                  <Text style={styles.listOptionDesc}>{style.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )

      case 'knowledge':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Solo Leveling Knowledge</Text>
            <Text style={styles.stepSubtitle}>How familiar are you with Solo Leveling?</Text>
            <View style={styles.optionsGrid}>
              {KNOWLEDGE_LEVELS.map(level => (
                <TouchableOpacity
                  key={level.id}
                  style={[
                    styles.optionCard,
                    profile.solo_leveling_knowledge === level.id && styles.optionCardSelected
                  ]}
                  onPress={() => setProfile(prev => ({ ...prev, solo_leveling_knowledge: level.id as 'none' | 'basic' | 'fan' | 'expert' }))}
                >
                  <Text style={styles.optionIcon}>{level.icon}</Text>
                  <Text style={styles.optionLabel}>{level.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )

      case 'complete':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.completeIcon}>✨</Text>
            <Text style={styles.welcomeTitle}>SYSTEM READY</Text>
            <View style={styles.systemMessage}>
              <Text style={styles.systemText}>[SYSTEM NOTIFICATION]</Text>
              <Text style={styles.systemContent}>
                Player profile initialized.{'\n'}
                AI companion calibrated.{'\n'}
                Daily quests will be generated.{'\n\n'}
                [The weak have no choice but to become strong.]
              </Text>
            </View>
            <Text style={styles.readyText}>
              Your journey begins now, {profile.full_name || 'Hunter'}!
            </Text>
          </View>
        )

      default:
        return null
    }
  }

  const canProceed = () => {
    switch (STEPS[currentStep]) {
      case 'name':
        return profile.full_name.trim().length > 0
      case 'goals':
        return profile.primary_goals.length > 0
      case 'fitness':
        return profile.fitness_level !== ''
      case 'motivation':
        return profile.motivation_style !== ''
      case 'communication':
        return profile.preferred_communication !== ''
      case 'knowledge':
        return profile.solo_leveling_knowledge !== ''
      default:
        return true
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]}
        style={styles.gradient}
      >
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${((currentStep + 1) / STEPS.length) * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {currentStep + 1} / {STEPS.length}
          </Text>
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderStep()}
        </ScrollView>

        {/* Navigation Buttons */}
        <View style={styles.navigation}>
          {currentStep > 0 && currentStep < STEPS.length - 1 && (
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
          )}
          
          {currentStep < STEPS.length - 1 ? (
            <GlowButton
              title={currentStep === 0 ? "Begin" : "Continue"}
              onPress={handleNext}
              disabled={!canProceed()}
              style={[styles.nextButton, currentStep === 0 && styles.fullWidthButton]}
            />
          ) : (
            <GlowButton
              title="Enter the System"
              onPress={handleComplete}
              style={styles.fullWidthButton}
            />
          )}
        </View>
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
  progressContainer: {
    paddingTop: 60,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.electricBlue,
    borderRadius: 2,
  },
  progressText: {
    color: COLORS.textDim,
    fontSize: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  stepContent: {
    alignItems: 'center',
  },
  welcomeIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    textAlign: 'center',
    letterSpacing: 3,
    marginBottom: 20,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  systemMessage: {
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
    borderRadius: 12,
    padding: 20,
    width: '100%',
  },
  systemText: {
    color: COLORS.electricBlue,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  systemContent: {
    color: COLORS.textLight,
    fontSize: 14,
    lineHeight: 22,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    textAlign: 'center',
    marginBottom: 10,
  },
  stepSubtitle: {
    fontSize: 14,
    color: COLORS.textDim,
    textAlign: 'center',
    marginBottom: 30,
  },
  textInput: {
    width: '100%',
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2,
    borderColor: COLORS.electricBlue,
    borderRadius: 12,
    paddingHorizontal: 20,
    fontSize: 18,
    color: COLORS.textWhite,
    textAlign: 'center',
    marginTop: 20,
  },
  hint: {
    color: COLORS.textDim,
    fontSize: 12,
    marginTop: 10,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 10,
  },
  optionCard: {
    width: (width - 64) / 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  optionCardSelected: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderColor: COLORS.electricBlue,
  },
  optionIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  optionLabel: {
    color: COLORS.textWhite,
    fontSize: 14,
    textAlign: 'center',
  },
  optionsList: {
    width: '100%',
    gap: 12,
  },
  listOption: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 16,
  },
  listOptionSelected: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderColor: COLORS.electricBlue,
  },
  listOptionTitle: {
    color: COLORS.textWhite,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  listOptionDesc: {
    color: COLORS.textDim,
    fontSize: 13,
  },
  completeIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  readyText: {
    color: COLORS.frameGold,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 30,
    textAlign: 'center',
  },
  navigation: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  backButton: {
    height: 56,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  backButtonText: {
    color: COLORS.textLight,
    fontSize: 16,
  },
  nextButton: {
    flex: 1,
  },
  fullWidthButton: {
    flex: 1,
  },
})
