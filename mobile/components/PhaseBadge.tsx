import React from 'react'
import { View, Text } from 'react-native'
import { styles } from '../styles/components/PhaseBadgeStyles'

interface PhaseBadgeProps {
  phase: 'bronze' | 'silver' | 'gold' | 'monarch' | 'demigod' | 'god'
}

export const PhaseBadge: React.FC<PhaseBadgeProps> = ({ phase }) => {
  const getPhaseStyle = () => {
    switch (phase) {
      case 'bronze':
        return styles.bronze
      case 'silver':
        return styles.silver
      case 'gold':
        return styles.gold
      case 'monarch':
        return styles.monarch
      case 'demigod':
        return styles.demigod
      case 'god':
        return styles.god
    }
  }

  return (
    <View style={[styles.badge, getPhaseStyle()]}>
      <Text style={styles.text}>{phase.toUpperCase()}</Text>
    </View>
  )
}
