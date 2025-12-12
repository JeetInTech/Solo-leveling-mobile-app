import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Switch, Alert, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import LinearGradient from 'react-native-linear-gradient'
import { useAuth } from '../contexts/AuthContext'
import { BottomNav } from '../components'
import { COLORS, ICONS } from '../theme'

type NavigationProp = NativeStackNavigationProp<any>;

export default function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { signOut } = useAuth()
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [stepsEnabled, setStepsEnabled] = useState(false)
  const [sleepEnabled, setSleepEnabled] = useState(false)

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut()
            router.replace('/auth/login')
          },
        },
      ]
    )
  }

  return (
    <LinearGradient colors={[COLORS.background, COLORS.backgroundDark]} style={styles.container}>
      <ScrollView style={styles.scrollContent} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>{ICONS.back}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>⚙ SETTINGS ⚙</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>◈ NOTIFICATIONS ◈</Text>
          <View style={styles.settingCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingLabel}>Push Notifications</Text>
                <Text style={styles.settingDescription}>
                  Get notified about quests and achievements
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: COLORS.cardDark, true: COLORS.electricBlue }}
                thumbColor={notificationsEnabled ? COLORS.textWhite : COLORS.textDim}
              />
            </View>
          </View>
        </View>

        {/* Sensor Permissions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>◈ SENSOR PERMISSIONS ◈</Text>
          <View style={styles.settingCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingLabel}>Step Tracking</Text>
                <Text style={styles.settingDescription}>
                  Track your daily steps for fitness quests
                </Text>
              </View>
              <Switch
                value={stepsEnabled}
                onValueChange={setStepsEnabled}
                trackColor={{ false: COLORS.cardDark, true: COLORS.electricBlue }}
                thumbColor={stepsEnabled ? COLORS.textWhite : COLORS.textDim}
              />
            </View>

            <View style={styles.settingDivider} />

            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingLabel}>Sleep Tracking</Text>
                <Text style={styles.settingDescription}>
                  Monitor sleep patterns for wellness
                </Text>
              </View>
              <Switch
                value={sleepEnabled}
                onValueChange={setSleepEnabled}
                trackColor={{ false: COLORS.cardDark, true: COLORS.electricBlue }}
                thumbColor={sleepEnabled ? COLORS.textWhite : COLORS.textDim}
              />
            </View>
          </View>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>◈ ACCOUNT ◈</Text>
          
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Profile')}
          >
            <LinearGradient
              colors={[COLORS.cardDark, COLORS.backgroundDark]}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>{ICONS.user} VIEW PROFILE</Text>
              <Text style={styles.buttonIcon}>▶</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button}>
            <LinearGradient
              colors={[COLORS.cardDark, COLORS.backgroundDark]}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>{ICONS.shield} PRIVACY SETTINGS</Text>
              <Text style={styles.buttonIcon}>▶</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button}>
            <LinearGradient
              colors={[COLORS.cardDark, COLORS.backgroundDark]}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>{ICONS.download} EXPORT DATA</Text>
              <Text style={styles.buttonIcon}>▶</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.dangerButton]}
            onPress={handleSignOut}
          >
            <LinearGradient
              colors={['rgba(239, 68, 68, 0.2)', 'rgba(220, 38, 38, 0.1)']}
              style={styles.buttonGradient}
            >
              <Text style={[styles.buttonText, styles.dangerButtonText]}>SIGN OUT</Text>
              <Text style={[styles.buttonIcon, styles.dangerButtonText]}>▶</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>Version 1.0.0 • Solo Leveling System</Text>
      </ScrollView>

      {/* Navigation */}
      <BottomNav />
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    fontSize: 24,
    color: COLORS.electricBlue,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.electricBlue,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    letterSpacing: 2,
  },
  section: {
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.electricBlue,
    marginBottom: 15,
    letterSpacing: 2,
  },
  settingCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  settingDivider: {
    height: 1,
    backgroundColor: COLORS.electricBlue,
    opacity: 0.2,
    marginHorizontal: 16,
  },
  settingLeft: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textWhite,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: COLORS.textDim,
    lineHeight: 16,
  },
  button: {
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
  },
  buttonGradient: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textWhite,
    letterSpacing: 1,
  },
  buttonIcon: {
    fontSize: 16,
    color: COLORS.electricBlue,
  },
  dangerButton: {
    marginTop: 10,
    borderColor: COLORS.red,
  },
  dangerButtonText: {
    color: COLORS.red,
  },
  versionText: {
    fontSize: 12,
    color: COLORS.textDim,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
})
