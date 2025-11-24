import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native'
import { router } from 'expo-router'
import { useAuth } from '../contexts/AuthContext'
import { styles } from '../styles/screens/SettingsScreenStyles'
import { COLORS, ICONS } from '../theme'

export default function SettingsScreen() {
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
    <View style={styles.container}>
      <ScrollView style={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: COLORS.primaryGlow, fontSize: 24 }}>{ICONS.back}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Text style={styles.settingDescription}>
                Get notified about quests and achievements
              </Text>
            </View>
            <View style={styles.settingRight}>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: COLORS.textDim, true: COLORS.primaryGlow }}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sensor Permissions</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Step Tracking</Text>
              <Text style={styles.settingDescription}>
                Track your daily steps for fitness quests
              </Text>
            </View>
            <View style={styles.settingRight}>
              <Switch
                value={stepsEnabled}
                onValueChange={setStepsEnabled}
                trackColor={{ false: COLORS.textDim, true: COLORS.primaryGlow }}
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Sleep Tracking</Text>
              <Text style={styles.settingDescription}>
                Monitor sleep patterns for wellness
              </Text>
            </View>
            <View style={styles.settingRight}>
              <Switch
                value={sleepEnabled}
                onValueChange={setSleepEnabled}
                trackColor={{ false: COLORS.textDim, true: COLORS.primaryGlow }}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Privacy Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Export Data</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.dangerButton]}
            onPress={handleSignOut}
          >
            <Text style={[styles.buttonText, styles.dangerButtonText]}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>
    </View>
  )
}
