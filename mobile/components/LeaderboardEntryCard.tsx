import React from 'react'
import { View, Text } from 'react-native'
import { styles } from '../styles/components/LeaderboardEntryCardStyles'
import { LeaderboardEntry } from '../types'
import { ICONS } from '../theme'

interface LeaderboardEntryCardProps {
  entry: LeaderboardEntry
  rank: number
}

export const LeaderboardEntryCard: React.FC<LeaderboardEntryCardProps> = ({
  entry,
  rank,
}) => {
  const getCrownIcon = () => {
    if (rank === 1) return ICONS.crown
    if (rank === 2) return ICONS.silver
    if (rank === 3) return ICONS.bronze
    return null
  }

  const getRankStyle = () => {
    if (rank === 1) return styles.rankTop1
    if (rank === 2) return styles.rankTop2
    if (rank === 3) return styles.rankTop3
    return null
  }

  return (
    <View style={styles.card}>
      <View style={styles.rankContainer}>
        {getCrownIcon() && (
          <Text style={styles.crownIcon}>{getCrownIcon()}</Text>
        )}
        <Text style={[styles.rank, getRankStyle()]}>#{rank}</Text>
      </View>

      <View style={styles.avatarContainer}>
        <View style={{ width: '100%', height: '100%', backgroundColor: '#4A90E2', borderRadius: 25, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 20, color: '#FFF' }}>{entry.username.charAt(0).toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.username}>{entry.username}</Text>
        <Text style={styles.levelText}>Level {entry.level}</Text>
      </View>

      <View style={styles.pointsContainer}>
        <Text style={styles.points}>{entry.total_points.toLocaleString()}</Text>
        <Text style={styles.pointsLabel}>pts</Text>
      </View>
    </View>
  )
}
