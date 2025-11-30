import React from 'react'
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router, usePathname } from 'expo-router'
import { COLORS, ICONS } from '../theme'

interface NavItem {
  route: string
  icon: string
  label: string
}

const navItems: NavItem[] = [
  { route: '/home', icon: ICONS.home, label: 'Home' },
  { route: '/stats', icon: ICONS.stats, label: 'Stats' },
  { route: '/leaderboard', icon: ICONS.leaderboard, label: 'Ranks' },
  { route: '/achievements', icon: ICONS.achievements, label: 'Badges' },
  { route: '/settings', icon: ICONS.settings, label: 'Settings' },
]

export function BottomNav() {
  const pathname = usePathname()

  const isActive = (route: string) => {
    return pathname === route
  }

  return (
    <LinearGradient
      colors={['rgba(15, 22, 60, 0.95)', 'rgba(10, 10, 30, 0.98)']}
      style={styles.navBar}
    >
      {navItems.map((item) => (
        <TouchableOpacity
          key={item.route}
          style={styles.navItem}
          onPress={() => router.push(item.route as any)}
        >
          <Text style={[
            styles.navIcon,
            isActive(item.route) && styles.navIconActive
          ]}>
            {item.icon}
          </Text>
          <Text style={[
            styles.navText,
            isActive(item.route) && styles.navTextActive
          ]}>
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 12,
    paddingBottom: 25,
    borderTopWidth: 1,
    borderTopColor: COLORS.electricBlue,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  navIcon: {
    fontSize: 24,
    color: COLORS.textDim,
    marginBottom: 4,
  },
  navIconActive: {
    color: COLORS.electricBlue,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  navText: {
    fontSize: 11,
    color: COLORS.textDim,
    fontWeight: '600',
  },
  navTextActive: {
    color: COLORS.electricBlue,
  },
})
