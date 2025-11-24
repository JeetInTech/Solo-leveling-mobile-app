import React from 'react'
import { View, Text } from 'react-native'
import { styles } from '../styles/components/AvatarFaceStyles'
import { ICONS } from '../theme'

interface AvatarFaceProps {
  phase?: 'bronze' | 'silver' | 'gold' | 'monarch' | 'demigod' | 'god'
  size?: 'small' | 'medium' | 'large'
  mood?: string
}

export const AvatarFace: React.FC<AvatarFaceProps> = ({
  phase = 'bronze',
  size = 'medium',
  mood = 'neutral',
}) => {
  const getPhaseStyle = () => {
    switch (phase) {
      case 'bronze':
        return styles.phaseGlowBronze
      case 'silver':
        return styles.phaseGlowSilver
      case 'gold':
        return styles.phaseGlowGold
      case 'monarch':
        return styles.phaseGlowMonarch
      case 'demigod':
        return styles.phaseGlowDemigod
      case 'god':
        return styles.phaseGlowGod
      default:
        return null
    }
  }

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return styles.avatarSmall
      case 'large':
        return styles.avatarLarge
      default:
        return null
    }
  }

  const getMoodEmoji = () => {
    const emojis: { [key: string]: string } = {
      happy: ICONS.happy,
      neutral: ICONS.neutral,
      focused: ICONS.focused,
      tired: ICONS.tired,
      excited: ICONS.excited,
      determined: ICONS.determined,
    }
    return emojis[mood] || ICONS.neutral
  }

  return (
    <View style={styles.container}>
      <View style={[styles.avatarWrapper, getPhaseStyle(), getSizeStyle()]}>
        <View style={styles.eyeContainer}>
          <Text style={{ fontSize: size === 'large' ? 80 : size === 'small' ? 30 : 50 }}>
            {getMoodEmoji()}
          </Text>
        </View>
      </View>
    </View>
  )
}
