import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { COLORS } from '../theme'
import api from '../lib/api'
import Svg, { Path, Rect, Circle, Line } from 'react-native-svg'

const { width } = Dimensions.get('window')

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

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const [statsRes, userRes] = await Promise.all([
        api.get('/stats/me'),
        api.get('/users/me')
      ])
      
      setProfile({
        username: userRes.data.username || 'Player',
        level: statsRes.data.level,
        phase: statsRes.data.phase,
        strength: statsRes.data.strength,
        resistance: statsRes.data.resistance,
        agility: statsRes.data.agility,
        vitality: statsRes.data.vitality,
        magic_power: statsRes.data.magic_power,
        luck: statsRes.data.luck,
        achievements_count: 5, // placeholder
        class_type: 'Shadow Monarch',
        nation: 'Global City',
        clan: '---',
        alignment: 'Chaotic Neutral',
        height: 180,
        weight: 75,
      })
    } catch (error) {
      console.error('Failed to load profile:', error)
    } finally {
      setLoading(false)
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
      bronze: COLORS.bronze,
      silver: COLORS.silver,
      gold: COLORS.gold,
      platinum: COLORS.platinum,
      monarch: COLORS.monarch,
      demigod: COLORS.demigod,
      god: COLORS.god,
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
          {/* Back button */}
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>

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
                d="M 340 5 L 360 5 Q 365 5 365 10 L 365 30"
                stroke={COLORS.frameGold}
                strokeWidth="3"
                fill="none"
              />
              <Circle cx="340" cy="5" r="3" fill={COLORS.frameGold} />
              
              {/* Bottom corners */}
              <Path
                d="M 30 695 L 10 695 Q 5 695 5 690 L 5 670"
                stroke={COLORS.frameGold}
                strokeWidth="3"
                fill="none"
              />
              <Circle cx="30" cy="695" r="3" fill={COLORS.frameGold} />
              
              <Path
                d="M 340 695 L 360 695 Q 365 695 365 690 L 365 670"
                stroke={COLORS.frameGold}
                strokeWidth="3"
                fill="none"
              />
              <Circle cx="340" cy="695" r="3" fill={COLORS.frameGold} />
              
              {/* Main border */}
              <Rect
                x="3"
                y="3"
                width="364"
                height="694"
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
                <InfoRow label="Name" value={profile.username} />
                <InfoRow label="Year(s)" value="Age Unknown, Timeless" />
                <InfoRow label="Class" value={profile.class_type || 'Unknown'} />
                <InfoRow label="Nation" value={profile.nation || 'Unknown'} />
                <InfoRow label="Clan" value={profile.clan || '---'} />
                <InfoRow 
                  label="Alias" 
                  value="One Who Leaves Behind Jet-Black Silhouettes" 
                  isMultiLine 
                />
                <InfoRow 
                  label="Height · Weight" 
                  value={`${profile.height || 180}cm · ${profile.weight || 75}kg`} 
                />
                <InfoRow label="Alignment" value={profile.alignment || 'Neutral'} />
              </View>

              <View style={styles.divider} />

              {/* Stats Section */}
              <View style={styles.statsSection}>
                <StatRow 
                  label="Strength" 
                  value={profile.strength} 
                  color={COLORS.danger}
                />
                <StatRow 
                  label="Resistance" 
                  value={profile.resistance} 
                  color={COLORS.frameGold}
                />
                <StatRow 
                  label="Agility" 
                  value={profile.agility} 
                  color={COLORS.textGreen}
                />
                <StatRow 
                  label="Vitality" 
                  value={profile.vitality} 
                  color={COLORS.success}
                />
                <StatRow 
                  label="Magic Power" 
                  value={profile.magic_power} 
                  color={COLORS.violetPurple}
                />
                <StatRow 
                  label="Luck" 
                  value={profile.luck} 
                  color={COLORS.electricBlue}
                />
              </View>

              <View style={styles.divider} />

              {/* Achievements */}
              <View style={styles.achievementSection}>
                <Text style={styles.achievementText}>
                  Achievements ({profile.achievements_count})
                </Text>
              </View>

              {/* Bottom ornament */}
              <View style={styles.bottomOrnament}>
                <Svg width="60" height="30" viewBox="0 0 60 30">
                  <Path
                    d="M 5 15 Q 15 5 25 15 Q 35 25 45 15 Q 50 10 55 15"
                    stroke={COLORS.frameBorder}
                    strokeWidth="2"
                    fill="none"
                  />
                </Svg>
              </View>
            </LinearGradient>
          </View>
        </ScrollView>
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
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingText: {
    color: COLORS.textWhite,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.glassBackground,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  backText: {
    color: COLORS.textWhite,
    fontSize: 24,
    fontWeight: 'bold',
  },
  profileCard: {
    width: '100%',
    minHeight: 700,
    position: 'relative',
  },
  cardGradient: {
    flex: 1,
    padding: 25,
    borderRadius: 8,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    textAlign: 'center',
    letterSpacing: 3,
    marginBottom: 15,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.frameBorder,
    marginVertical: 15,
    opacity: 0.5,
  },
  infoSection: {
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    marginVertical: 6,
  },
  infoRowMultiLine: {
    flexDirection: 'column',
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.textDim,
    fontWeight: '600',
    minWidth: 100,
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.textWhite,
    flex: 1,
    fontWeight: '500',
  },
  infoValueMultiLine: {
    marginTop: 4,
    marginLeft: 0,
  },
  statsSection: {
    marginVertical: 15,
  },
  statRow: {
    marginVertical: 4,
  },
  statLabel: {
    fontSize: 15,
    color: COLORS.textWhite,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  achievementSection: {
    alignItems: 'center',
    marginVertical: 10,
  },
  achievementText: {
    fontSize: 15,
    color: COLORS.textWhite,
    fontWeight: '600',
  },
  bottomOrnament: {
    alignItems: 'center',
    marginTop: 15,
    opacity: 0.6,
  },
})
