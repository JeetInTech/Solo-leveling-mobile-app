import React from 'react'
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation, useRoute } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { COLORS, ICONS } from '../theme'

type NavigationProp = NativeStackNavigationProp<any>;

interface NavItem {
  route: string
  icon: string
  label: string
}

const navItems: NavItem[] = [
  { route: 'Home', icon: ICONS.home, label: 'Home' },
  { route: 'Stats', icon: ICONS.stats, label: 'Stats' },
  { route: 'Leaderboard', icon: ICONS.leaderboard, label: 'Ranks' },
  { route: 'Achievements', icon: ICONS.achievements, label: 'Badges' },
  { route: 'Settings', icon: ICONS.settings, label: 'Settings' },
]

export function BottomNav() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();

  const isActive = (routeName: string) => {
    return route.name === routeName;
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
          onPress={() => navigation.navigate(item.route)}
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
