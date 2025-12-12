import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { COLORS } from '../theme'

type NavigationProp = NativeStackNavigationProp<any>;

export default function AIPersonalityScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [selectedStyle, setSelectedStyle] = useState('motivational')
  const [voiceEnabled, setVoiceEnabled] = useState(true)

  const styles_data = [
    { id: 'formal', label: 'Formal', emoji: '👔', desc: 'Professional and direct' },
    { id: 'casual', label: 'Casual', emoji: '😊', desc: 'Friendly and relaxed' },
    { id: 'motivational', label: 'Motivational', emoji: '🔥', desc: 'Inspiring and encouraging' },
  ]

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>AI Personality</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <Text style={styles.sectionTitle}>Communication Style</Text>

          {styles_data.map(style => (
            <TouchableOpacity
              key={style.id}
              style={[styles.styleCard, selectedStyle === style.id && styles.styleCardSelected]}
              onPress={() => setSelectedStyle(style.id)}
            >
              <Text style={styles.styleEmoji}>{style.emoji}</Text>
              <View style={styles.styleInfo}>
                <Text style={styles.styleLabel}>{style.label}</Text>
                <Text style={styles.styleDesc}>{style.desc}</Text>
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Voice Responses</Text>
            <Switch
              value={voiceEnabled}
              onValueChange={setVoiceEnabled}
              trackColor={{ false: COLORS.cardDark, true: COLORS.electricBlue }}
              thumbColor={voiceEnabled ? COLORS.textWhite : COLORS.textDim}
            />
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60 },
  backButton: { padding: 8 },
  backButtonText: { fontSize: 16, color: COLORS.electricBlue, fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textWhite },
  saveButton: { padding: 8 },
  saveButtonText: { fontSize: 16, color: COLORS.electricBlue, fontWeight: '600' },
  scrollView: { flex: 1 },
  content: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 20 },
  styleCard: { backgroundColor: COLORS.cardDark, borderRadius: 12, padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  styleCardSelected: { borderColor: COLORS.electricBlue, backgroundColor: 'rgba(74, 144, 226, 0.2)' },
  styleEmoji: { fontSize: 32, marginRight: 16 },
  styleInfo: { flex: 1 },
  styleLabel: { fontSize: 16, fontWeight: '600', color: COLORS.textWhite, marginBottom: 4 },
  styleDesc: { fontSize: 14, color: COLORS.textDim },
  settingItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.cardDark, borderRadius: 12, padding: 16, marginTop: 20 },
  settingLabel: { fontSize: 16, color: COLORS.textWhite, fontWeight: '600' },
})

