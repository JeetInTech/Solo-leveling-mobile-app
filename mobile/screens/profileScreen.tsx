import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions, TextInput, Modal, Alert } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { COLORS, ICONS } from '../theme'
import { BottomNav, AchievementBadge } from '../components'
import api from '../lib/api'
import Svg, { Path, Rect, Circle } from 'react-native-svg'

const { width } = Dimensions.get('window')

type NavigationProp = NativeStackNavigationProp<any>;

interface UserProfile {
  username: string
  level: number
  phase: string
  strength: number
  resistance: number
  agility: number
  vitality: number
  magic_power: number
  luck: number
  achievements_count: number
  class_type?: string
  nation?: string
  clan?: string
  alignment?: string
  height?: number
  weight?: number
}

interface Achievement {
  id: string
  name: string
  badge_id: string
  earned_at: string
}

export default function ProfileScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({})

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const [statsRes, userRes, achievementsRes] = await Promise.all([
        api.get('/stats/me'),
        api.get('/users/me'),
        api.get('/achievements/me')
      ])
      
      const profileData = {
        username: userRes.data.username || 'Player',
        level: statsRes.data.level,
        phase: statsRes.data.phase,
        strength: statsRes.data.strength || 0,
        resistance: statsRes.data.resistance || 0,
        agility: statsRes.data.agility || 0,
        vitality: statsRes.data.vitality || 0,
        magic_power: statsRes.data.magic_power || 0,
        luck: statsRes.data.luck || 0,
        achievements_count: achievementsRes.data.length,
        class_type: userRes.data.class_type || 'Shadow Monarch',
        nation: userRes.data.nation || 'Global City',
        clan: userRes.data.clan || '---',
        alignment: userRes.data.alignment || 'Chaotic Neutral',
        height: userRes.data.height || 180,
        weight: userRes.data.weight || 75,
      }
      
      setProfile(profileData)
      setAchievements(achievementsRes.data)
      setEditedProfile(profileData)
    } catch (error) {
      console.error('Failed to load profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    try {
      await api.put('/users/me', {
        username: editedProfile.username,
        class_type: editedProfile.class_type,
        nation: editedProfile.nation,
        clan: editedProfile.clan,
        alignment: editedProfile.alignment,
        height: editedProfile.height,
        weight: editedProfile.weight,
      })
      
      Alert.alert('Success', 'Profile updated successfully!')
      setEditMode(false)
      loadProfile()
    } catch (error) {
      console.error('Failed to update profile:', error)
      Alert.alert('Error', 'Failed to update profile')
    }
  }

  if (loading || !profile) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </LinearGradient>
      </View>
    )
  }

  const getPhaseColor = (phase: string) => {
    const phases: { [key: string]: string } = {
      infant: COLORS.textGray,
      bronze: COLORS.bronze || '#CD7F32',
      silver: COLORS.silver || '#C0C0C0',
      gold: COLORS.gold || '#FFD700',
      platinum: COLORS.platinum || '#E5E4E2',
      monarch: COLORS.monarch || '#9B30FF',
      demigod: COLORS.demigod || '#FF4500',
      god: COLORS.god || '#FFD700',
    }
    return phases[phase.toLowerCase()] || COLORS.textWhite
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Back and Edit buttons */}
          <View style={styles.headerButtons}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Text style={styles.backText}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.editButton} 
              onPress={() => editMode ? handleSaveProfile() : setEditMode(true)}
            >
              <Text style={styles.editText}>{editMode ? '💾 Save' : '✏️ Edit'}</Text>
            </TouchableOpacity>
          </View>

          {/* Main Profile Card with Ornate Border */}
          <View style={styles.profileCard}>
            {/* Ornate SVG Border */}
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
              {/* Top corners */}
              <Path
                d="M 30 5 L 10 5 Q 5 5 5 10 L 5 30"
                stroke={COLORS.frameGold}
                strokeWidth="3"
                fill="none"
              />
              <Circle cx="30" cy="5" r="3" fill={COLORS.frameGold} />
              
              <Path
                d={`M ${width - 90} 5 L ${width - 70} 5 Q ${width - 65} 5 ${width - 65} 10 L ${width - 65} 30`}
                stroke={COLORS.frameGold}
                strokeWidth="3"
                fill="none"
              />
              <Circle cx={width - 90} cy="5" r="3" fill={COLORS.frameGold} />
              
              {/* Main border */}
              <Rect
                x="3"
                y="3"
                width={width - 46}
                height="auto"
                stroke={COLORS.frameBorder}
                strokeWidth="2"
                fill="none"
                opacity="0.8"
              />
            </Svg>

            <LinearGradient
              colors={['rgba(30, 20, 60, 0.95)', 'rgba(15, 10, 40, 0.98)']}
              style={styles.cardGradient}
            >
              {/* Title */}
              <Text style={styles.cardTitle}>PLAYER STATUS</Text>
              
              <View style={styles.divider} />

              {/* Basic Info */}
              <View style={styles.infoSection}>
                {editMode ? (
                  <>
                    <EditableInfoRow 
                      label="Name" 
                      value={editedProfile.username || ''} 
                      onChangeText={(text) => setEditedProfile({...editedProfile, username: text})}
                    />
                    <EditableInfoRow 
                      label="Class" 
                      value={editedProfile.class_type || ''} 
                      onChangeText={(text) => setEditedProfile({...editedProfile, class_type: text})}
                    />
                    <EditableInfoRow 
                      label="Nation" 
                      value={editedProfile.nation || ''} 
                      onChangeText={(text) => setEditedProfile({...editedProfile, nation: text})}
                    />
                    <EditableInfoRow 
                      label="Clan" 
                      value={editedProfile.clan || ''} 
                      onChangeText={(text) => setEditedProfile({...editedProfile, clan: text})}
                    />
                    <EditableInfoRow 
                      label="Height (cm)" 
                      value={String(editedProfile.height || 0)} 
                      onChangeText={(text) => setEditedProfile({...editedProfile, height: parseInt(text) || 0})}
                      keyboardType="numeric"
                    />
                    <EditableInfoRow 
                      label="Weight (kg)" 
                      value={String(editedProfile.weight || 0)} 
                      onChangeText={(text) => setEditedProfile({...editedProfile, weight: parseInt(text) || 0})}
                      keyboardType="numeric"
                    />
                    <EditableInfoRow 
                      label="Alignment" 
                      value={editedProfile.alignment || ''} 
                      onChangeText={(text) => setEditedProfile({...editedProfile, alignment: text})}
                    />
                  </>
                ) : (
                  <>
                    <InfoRow label="Name" value={profile.username} />
                    <InfoRow label="Level" value={`${profile.level} (${profile.phase.toUpperCase()})`} />
                    <InfoRow label="Class" value={profile.class_type || 'Unknown'} />
                    <InfoRow label="Nation" value={profile.nation || 'Unknown'} />
                    <InfoRow label="Clan" value={profile.clan || '---'} />
                    <InfoRow 
                      label="Height · Weight" 
                      value={`${profile.height || 180}cm · ${profile.weight || 75}kg`} 
                    />
                    <InfoRow label="Alignment" value={profile.alignment || 'Neutral'} />
                  </>
                )}
              </View>

              <View style={styles.divider} />

              {/* Stats Section */}
              <View style={styles.statsSection}>
                <StatRow label="Strength" value={profile.strength} color={COLORS.danger} />
                <StatRow label="Resistance" value={profile.resistance} color={COLORS.frameGold} />
                <StatRow label="Agility" value={profile.agility} color={COLORS.textGreen || '#10B981'} />
                <StatRow label="Vitality" value={profile.vitality} color={COLORS.success} />
                <StatRow label="Magic Power" value={profile.magic_power} color={COLORS.violetPurple} />
                <StatRow label="Luck" value={profile.luck} color={COLORS.electricBlue} />
              </View>

              <View style={styles.divider} />

              {/* Achievements */}
              <View style={styles.achievementSection}>
                <Text style={styles.achievementTitle}>
                  Achievements ({profile.achievements_count})
                </Text>
                <View style={styles.badgeContainer}>
                  {achievements.slice(0, 6).map((achievement) => (
                    <View key={achievement.id} style={styles.badgeItem}>
                      <View style={styles.badge}>
                        <Text style={styles.badgeIcon}>🏆</Text>
                      </View>
                      <Text style={styles.badgeName} numberOfLines={1}>{achievement.name}</Text>
                    </View>
                  ))}
                  {achievements.length === 0 && (
                    <Text style={styles.noBadgesText}>No achievements yet. Complete quests to earn badges!</Text>
                  )}
                </View>
              </View>
            </LinearGradient>
          </View>
        </ScrollView>

        {/* Navigation */}
        <BottomNav />
      </LinearGradient>
    </View>
  )
}

interface InfoRowProps {
  label: string
  value: string
  isMultiLine?: boolean
}

function InfoRow({ label, value, isMultiLine }: InfoRowProps) {
  return (
    <View style={[styles.infoRow, isMultiLine && styles.infoRowMultiLine]}>
      <Text style={styles.infoLabel}>{label}:</Text>
      <Text style={[styles.infoValue, isMultiLine && styles.infoValueMultiLine]}>
        {value}
      </Text>
    </View>
  )
}

interface EditableInfoRowProps {
  label: string
  value: string
  onChangeText: (text: string) => void
  keyboardType?: 'default' | 'numeric'
}

function EditableInfoRow({ label, value, onChangeText, keyboardType = 'default' }: EditableInfoRowProps) {
  return (
    <View style={styles.editableInfoRow}>
      <Text style={styles.infoLabel}>{label}:</Text>
      <TextInput
        style={styles.editInput}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholderTextColor={COLORS.textDim}
      />
    </View>
  )
}

interface StatRowProps {
  label: string
  value: number
  color: string
}

function StatRow({ label, value, color }: StatRowProps) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>[{label} {value}]</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 120 },
  loadingText: { color: COLORS.textWhite, fontSize: 16, textAlign: 'center', marginTop: 100 },
  headerButtons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.glassBackground, borderWidth: 1, borderColor: COLORS.electricBlue, justifyContent: 'center', alignItems: 'center' },
  backText: { color: COLORS.textWhite, fontSize: 24, fontWeight: 'bold' },
  editButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: COLORS.violetPurple, borderWidth: 1, borderColor: COLORS.purpleGlow },
  editText: { color: COLORS.textWhite, fontSize: 14, fontWeight: 'bold' },
  profileCard: { width: '100%', minHeight: 600, position: 'relative' },
  cardGradient: { flex: 1, padding: 25, borderRadius: 8 },
  cardTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.textWhite, textAlign: 'center', letterSpacing: 3, marginBottom: 15 },
  divider: { height: 1, backgroundColor: COLORS.frameBorder, marginVertical: 15, opacity: 0.5 },
  infoSection: { marginVertical: 10 },
  infoRow: { flexDirection: 'row', marginVertical: 6 },
  infoRowMultiLine: { flexDirection: 'column' },
  infoLabel: { fontSize: 14, color: COLORS.textDim, fontWeight: '600', minWidth: 100 },
  infoValue: { fontSize: 14, color: COLORS.textWhite, flex: 1, fontWeight: '500' },
  infoValueMultiLine: { marginTop: 4, marginLeft: 0 },
  editableInfoRow: { marginVertical: 6 },
  editInput: { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderWidth: 1, borderColor: COLORS.electricBlue, borderRadius: 8, padding: 8, fontSize: 14, color: COLORS.textWhite, marginTop: 4 },
  statsSection: { marginVertical: 15 },
  statRow: { marginVertical: 4 },
  statLabel: { fontSize: 15, color: COLORS.textWhite, fontWeight: '600', letterSpacing: 0.5 },
  achievementSection: { alignItems: 'center', marginVertical: 10 },
  achievementTitle: { fontSize: 18, color: COLORS.textWhite, fontWeight: 'bold', marginBottom: 16 },
  achievementText: { fontSize: 15, color: COLORS.textWhite, fontWeight: '600' },
  badgeContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 12 },
  badgeItem: { alignItems: 'center', margin: 8, width: 80 },
  badge: { width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.frameGold + '20', borderWidth: 2, borderColor: COLORS.frameGold, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  badgeIcon: { fontSize: 32 },
  badgeName: { fontSize: 10, color: COLORS.textDim, textAlign: 'center' },
  noBadgesText: { fontSize: 14, color: COLORS.textDim, textAlign: 'center', marginTop: 16, fontStyle: 'italic' },
  bottomOrnament: { alignItems: 'center', marginTop: 15, opacity: 0.6 },
})
