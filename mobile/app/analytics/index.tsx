import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { COLORS } from '../../theme'

const { width } = Dimensions.get('window')

type TimeFilter = 'week' | 'month' | 'year'

const QUEST_CATEGORIES = [
  { id: 'fitness', label: 'Fitness', color: '#48BB78', count: 12 },
  { id: 'study', label: 'Study', color: '#4299E1', count: 8 },
  { id: 'work', label: 'Work', color: '#ED8936', count: 15 },
  { id: 'health', label: 'Health', color: '#38B2AC', count: 6 },
  { id: 'other', label: 'Other', color: '#9F7AEA', count: 4 },
]

const WEEKLY_DATA = [
  { day: 'Mon', completed: 5, total: 7 },
  { day: 'Tue', completed: 6, total: 7 },
  { day: 'Wed', completed: 4, total: 6 },
  { day: 'Thu', completed: 7, total: 8 },
  { day: 'Fri', completed: 5, total: 7 },
  { day: 'Sat', completed: 3, total: 5 },
  { day: 'Sun', completed: 4, total: 6 },
]

const TIME_OF_DAY_DATA = [
  { time: 'Morning\n(6-12)', percentage: 45, color: '#F6AD55' },
  { time: 'Afternoon\n(12-18)', percentage: 35, color: '#4299E1' },
  { time: 'Evening\n(18-24)', percentage: 20, color: '#9F7AEA' },
]

const AI_INSIGHTS = [
  '🔥 Your best performance day is Thursday with 87.5% completion rate',
  '⏰ You complete 45% more quests in the morning',
  '📈 Your streak has improved by 40% this month',
  '💪 Fitness quests show the highest completion rate at 92%',
]

export default function AnalyticsScreen() {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('week')

  const totalQuests = 45
  const completedQuests = 34
  const completionRate = Math.round((completedQuests / totalQuests) * 100)
  const currentStreak = 7
  const avgTimePerQuest = 45 // minutes
  const bestDay = 'Thursday'

  const maxCompleted = Math.max(...WEEKLY_DATA.map(d => d.completed))

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quest Analytics</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Time Filter */}
        <View style={styles.filterContainer}>
          {(['week', 'month', 'year'] as TimeFilter[]).map(filter => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterButton,
                timeFilter === filter && styles.filterButtonActive
              ]}
              onPress={() => setTimeFilter(filter)}
            >
              <Text style={[
                styles.filterText,
                timeFilter === filter && styles.filterTextActive
              ]}>
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Completion Rate Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Completion Rate</Text>
            <View style={styles.completionCircle}>
              <Text style={styles.completionPercentage}>{completionRate}%</Text>
              <Text style={styles.completionLabel}>Success Rate</Text>
            </View>
            <Text style={styles.completionSubtext}>
              {completedQuests} of {totalQuests} quests completed
            </Text>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>🔥</Text>
              <Text style={styles.statValue}>{currentStreak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>⏱️</Text>
              <Text style={styles.statValue}>{avgTimePerQuest}</Text>
              <Text style={styles.statLabel}>Avg Minutes</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>⭐</Text>
              <Text style={styles.statValue}>{bestDay.slice(0, 3)}</Text>
              <Text style={styles.statLabel}>Best Day</Text>
            </View>
          </View>

          {/* Weekly Chart */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Weekly Performance</Text>
            <View style={styles.chartContainer}>
              {WEEKLY_DATA.map((data, index) => {
                const heightPercentage = (data.completed / maxCompleted) * 100
                const completionPercentage = (data.completed / data.total) * 100

                return (
                  <View key={index} style={styles.barContainer}>
                    <View style={styles.barWrapper}>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: `${heightPercentage}%`,
                            backgroundColor: completionPercentage >= 70
                              ? COLORS.textGreen
                              : completionPercentage >= 50
                              ? COLORS.warning
                              : COLORS.error
                          }
                        ]}
                      />
                    </View>
                    <Text style={styles.barValue}>{data.completed}</Text>
                    <Text style={styles.barLabel}>{data.day}</Text>
                  </View>
                )
              })}
            </View>
          </View>

          {/* Category Breakdown */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Quest Categories</Text>
            <View style={styles.categoryList}>
              {QUEST_CATEGORIES.map(category => {
                const totalCategoryQuests = QUEST_CATEGORIES.reduce((sum, c) => sum + c.count, 0)
                const percentage = Math.round((category.count / totalCategoryQuests) * 100)

                return (
                  <View key={category.id} style={styles.categoryItem}>
                    <View style={styles.categoryHeader}>
                      <View style={styles.categoryInfo}>
                        <View
                          style={[
                            styles.categoryDot,
                            { backgroundColor: category.color }
                          ]}
                        />
                        <Text style={styles.categoryLabel}>{category.label}</Text>
                      </View>
                      <Text style={styles.categoryCount}>{category.count}</Text>
                    </View>
                    <View style={styles.categoryBarContainer}>
                      <View
                        style={[
                          styles.categoryBar,
                          {
                            width: `${percentage}%`,
                            backgroundColor: category.color
                          }
                        ]}
                      />
                    </View>
                  </View>
                )
              })}
            </View>
          </View>

          {/* Time of Day Performance */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Performance by Time of Day</Text>
            <View style={styles.timeGrid}>
              {TIME_OF_DAY_DATA.map((data, index) => (
                <View key={index} style={styles.timeCard}>
                  <View
                    style={[
                      styles.timeCircle,
                      { backgroundColor: data.color }
                    ]}
                  >
                    <Text style={styles.timePercentage}>{data.percentage}%</Text>
                  </View>
                  <Text style={styles.timeLabel}>{data.time}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* AI Insights */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>AI Insights</Text>
            <Text style={styles.cardSubtitle}>Personalized observations about your progress</Text>
            <View style={styles.insightsList}>
              {AI_INSIGHTS.map((insight, index) => (
                <View key={index} style={styles.insightItem}>
                  <Text style={styles.insightText}>{insight}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Weekly Goals */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Weekly Goals Progress</Text>
            <View style={styles.goalsList}>
              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>Complete 30 quests</Text>
                <View style={styles.goalBar}>
                  <View style={[styles.goalFill, { width: '75%' }]} />
                </View>
                <Text style={styles.goalText}>23/30</Text>
              </View>

              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>Maintain 7-day streak</Text>
                <View style={styles.goalBar}>
                  <View style={[styles.goalFill, { width: '100%', backgroundColor: COLORS.textGreen }]} />
                </View>
                <Text style={styles.goalText}>7/7 ✓</Text>
              </View>

              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>Earn 500 XP</Text>
                <View style={styles.goalBar}>
                  <View style={[styles.goalFill, { width: '86%' }]} />
                </View>
                <Text style={styles.goalText}>430/500</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 60,
  },
  backButtonText: {
    color: COLORS.textLight,
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.electricBlue,
    borderColor: COLORS.electricBlue,
  },
  filterText: {
    color: COLORS.textDim,
    fontSize: 14,
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.textWhite,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textDim,
    marginBottom: 15,
  },
  completionCircle: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  completionPercentage: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.electricBlue,
    textShadowColor: COLORS.electricBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  completionLabel: {
    fontSize: 14,
    color: COLORS.textDim,
    marginTop: 8,
  },
  completionSubtext: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textDim,
    textAlign: 'center',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    marginTop: 20,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barWrapper: {
    width: '100%',
    height: 100,
    justifyContent: 'flex-end',
    paddingHorizontal: 4,
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 10,
  },
  barValue: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  barLabel: {
    fontSize: 10,
    color: COLORS.textDim,
  },
  categoryList: {
    gap: 16,
    marginTop: 15,
  },
  categoryItem: {
    gap: 8,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryLabel: {
    fontSize: 14,
    color: COLORS.textWhite,
    fontWeight: '600',
  },
  categoryCount: {
    fontSize: 14,
    color: COLORS.textDim,
    fontWeight: 'bold',
  },
  categoryBarContainer: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryBar: {
    height: '100%',
    borderRadius: 3,
  },
  timeGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 10,
  },
  timeCard: {
    flex: 1,
    alignItems: 'center',
  },
  timeCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  timePercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  timeLabel: {
    fontSize: 11,
    color: COLORS.textDim,
    textAlign: 'center',
    lineHeight: 14,
  },
  insightsList: {
    gap: 12,
    marginTop: 10,
  },
  insightItem: {
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: COLORS.electricBlue,
    padding: 12,
    borderRadius: 8,
  },
  insightText: {
    fontSize: 13,
    color: COLORS.textLight,
    lineHeight: 20,
  },
  goalsList: {
    gap: 16,
    marginTop: 15,
  },
  goalItem: {
    gap: 8,
  },
  goalLabel: {
    fontSize: 14,
    color: COLORS.textWhite,
    fontWeight: '600',
  },
  goalBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    backgroundColor: COLORS.electricBlue,
    borderRadius: 4,
  },
  goalText: {
    fontSize: 12,
    color: COLORS.textDim,
  },
})
