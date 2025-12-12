import React, { useState } from 'react'
import { View, Text, TextInput, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { COLORS, ICONS } from '../theme'
import { GlowButton, BottomNav } from '../components'
import api from '../lib/api'

type NavigationProp = NativeStackNavigationProp<any>;

export default function CreateQuestScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('')
  const [difficulty, setDifficulty] = useState(2)
  const [statTarget, setStatTarget] = useState('strength')
  const [creating, setCreating] = useState(false)

  const statOptions = [
    { value: 'strength', label: 'Strength', icon: '💪' },
    { value: 'discipline', label: 'Discipline', icon: '🎯' },
    { value: 'intelligence', label: 'Intelligence', icon: '🧠' },
    { value: 'vitality', label: 'Vitality', icon: '❤️' },
    { value: 'focus', label: 'Focus', icon: '👁️' },
    { value: 'skill', label: 'Skill', icon: '⚡' },
  ]

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a quest title')
      return
    }

    const durationSec = duration ? parseInt(duration) * 60 : 0
    if (duration && (isNaN(durationSec) || durationSec <= 0)) {
      Alert.alert('Error', 'Please enter a valid duration in minutes')
      return
    }

    setCreating(true)
    try {
      const questData = {
        title: title.trim(),
        description: description.trim() || undefined,
        target_duration_sec: durationSec,
        reward_points: difficulty * 10, // Base reward calculation
        difficulty,
        stat_target: statTarget,
        due_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      }

      await api.post('/quests/create', questData)
      
      Alert.alert(
        'Quest Created!',
        'Your custom quest has been added successfully.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      )
    } catch (error) {
      console.error('Failed to create quest:', error)
      Alert.alert('Error', 'Failed to create quest. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]}
        style={styles.gradient}
      >
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Create Quest</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            <LinearGradient
              colors={['rgba(74, 144, 226, 0.2)', 'rgba(15, 22, 60, 0.9)']}
              style={styles.cardGradient}
            >
              {/* Title Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Quest Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Complete 30 push-ups"
                  placeholderTextColor={COLORS.textDim}
                  value={title}
                  onChangeText={setTitle}
                  maxLength={100}
                />
              </View>

              {/* Description Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Description (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Add more details about your quest..."
                  placeholderTextColor={COLORS.textDim}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                  maxLength={500}
                />
              </View>

              {/* Duration Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Duration (Minutes)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., 30"
                  placeholderTextColor={COLORS.textDim}
                  value={duration}
                  onChangeText={setDuration}
                  keyboardType="numeric"
                />
                <Text style={styles.hint}>Leave empty if no time limit</Text>
              </View>

              {/* Difficulty Selector */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Difficulty</Text>
                <View style={styles.difficultySelector}>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.difficultyButton,
                        difficulty === level && styles.difficultyButtonActive
                      ]}
                      onPress={() => setDifficulty(level)}
                    >
                      <Text
                        style={[
                          styles.difficultyText,
                          difficulty === level && styles.difficultyTextActive
                        ]}
                      >
                        {'⭐'.repeat(level)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Stat Target Selector */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Target Stat</Text>
                <View style={styles.statGrid}>
                  {statOptions.map((stat) => (
                    <TouchableOpacity
                      key={stat.value}
                      style={[
                        styles.statButton,
                        statTarget === stat.value && styles.statButtonActive
                      ]}
                      onPress={() => setStatTarget(stat.value)}
                    >
                      <Text style={styles.statIcon}>{stat.icon}</Text>
                      <Text
                        style={[
                          styles.statLabel,
                          statTarget === stat.value && styles.statLabelActive
                        ]}
                      >
                        {stat.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Reward Preview */}
              <View style={styles.rewardPreview}>
                <Text style={styles.rewardLabel}>Estimated Reward:</Text>
                <Text style={styles.rewardValue}>{difficulty * 10} points</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Create Button */}
          <GlowButton
            title="Create Quest"
            onPress={handleCreate}
            loading={creating}
            variant="primary"
            style={styles.createButton}
          />
        </ScrollView>

        <BottomNav />
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { flex: 1 },
  scrollView: { flex: 1 },
  content: { padding: 20, paddingBottom: 120 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.glassBackground, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.electricBlue },
  backIcon: { fontSize: 24, color: COLORS.textWhite, fontWeight: 'bold' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.textWhite, letterSpacing: 2 },
  formCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 24, shadowColor: COLORS.electricBlue, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 8, borderWidth: 1.5, borderColor: COLORS.electricBlue },
  cardGradient: { padding: 24 },
  inputGroup: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.textWhite, marginBottom: 8, letterSpacing: 0.5 },
  input: { backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: COLORS.electricBlue + '40', borderRadius: 8, padding: 12, fontSize: 16, color: COLORS.textWhite },
  textArea: { height: 100, textAlignVertical: 'top' },
  hint: { fontSize: 12, color: COLORS.textDim, marginTop: 4, fontStyle: 'italic' },
  difficultySelector: { flexDirection: 'row', justifyContent: 'space-between' },
  difficultyButton: { flex: 1, padding: 12, marginHorizontal: 4, borderRadius: 8, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: COLORS.electricBlue + '40', alignItems: 'center' },
  difficultyButtonActive: { backgroundColor: COLORS.electricBlue + '30', borderColor: COLORS.electricBlue },
  difficultyText: { fontSize: 14, color: COLORS.textDim },
  difficultyTextActive: { color: COLORS.electricBlue },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  statButton: { width: '31%', margin: '1%', padding: 12, borderRadius: 8, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: COLORS.violetPurple + '40', alignItems: 'center' },
  statButtonActive: { backgroundColor: COLORS.violetPurple + '30', borderColor: COLORS.violetPurple },
  statIcon: { fontSize: 24, marginBottom: 4 },
  statLabel: { fontSize: 11, color: COLORS.textDim, textAlign: 'center' },
  statLabelActive: { color: COLORS.violetPurple, fontWeight: '600' },
  rewardPreview: { marginTop: 8, padding: 16, backgroundColor: 'rgba(253, 224, 71, 0.1)', borderRadius: 8, borderWidth: 1, borderColor: COLORS.frameGold + '40', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rewardLabel: { fontSize: 14, color: COLORS.textDim },
  rewardValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.frameGold },
  createButton: { marginBottom: 24 },
})
