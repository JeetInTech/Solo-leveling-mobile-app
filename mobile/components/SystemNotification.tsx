import React, { useEffect, useRef } from 'react'
import { View, Text, Modal, TouchableOpacity, Animated, StyleSheet, Dimensions } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { COLORS } from '../theme'
import Svg, { Path, Rect } from 'react-native-svg'

const { width } = Dimensions.get('window')

interface SystemNotificationProps {
  visible: boolean
  onClose: () => void
  title?: string
  message: string
  type?: 'alarm' | 'message' | 'reward' | 'warning'
  highlightText?: string
  highlightColor?: string
}

export function SystemNotification({
  visible,
  onClose,
  title = 'ALARM',
  message,
  type = 'alarm',
  highlightText,
  highlightColor = COLORS.textGreen,
}: SystemNotificationProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current
  const glowAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(glowAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(glowAnim, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start()
    } else {
      scaleAnim.setValue(0)
    }
  }, [visible])

  const renderIcon = () => {
    switch (type) {
      case 'alarm':
        return '⚠'
      case 'message':
        return '✉'
      case 'reward':
        return '🎁'
      case 'warning':
        return '⚠'
      default:
        return '⚠'
    }
  }

  const renderMessage = () => {
    if (!highlightText) {
      return <Text style={styles.message}>{message}</Text>
    }

    const parts = message.split(highlightText)
    return (
      <Text style={styles.message}>
        {parts[0]}
        <Text style={[styles.highlightText, { color: highlightColor }]}>
          {highlightText}
        </Text>
        {parts[1]}
      </Text>
    )
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Ornate Frame Border */}
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
            {/* Corner ornaments */}
            <Path
              d="M 20 10 Q 10 10 10 20 L 10 50"
              stroke={COLORS.electricBlue}
              strokeWidth="2"
              fill="none"
            />
            <Path
              d="M 10 50 Q 10 60 20 60 L 50 60"
              stroke={COLORS.electricBlue}
              strokeWidth="2"
              fill="none"
            />
            
            <Path
              d="M 280 10 Q 290 10 290 20 L 290 50"
              stroke={COLORS.electricBlue}
              strokeWidth="2"
              fill="none"
            />
            <Path
              d="M 290 50 Q 290 60 280 60 L 250 60"
              stroke={COLORS.electricBlue}
              strokeWidth="2"
              fill="none"
            />
            
            <Path
              d="M 20 240 Q 10 240 10 230 L 10 200"
              stroke={COLORS.electricBlue}
              strokeWidth="2"
              fill="none"
            />
            <Path
              d="M 10 200 Q 10 190 20 190 L 50 190"
              stroke={COLORS.electricBlue}
              strokeWidth="2"
              fill="none"
            />
            
            <Path
              d="M 280 240 Q 290 240 290 230 L 290 200"
              stroke={COLORS.electricBlue}
              strokeWidth="2"
              fill="none"
            />
            <Path
              d="M 290 200 Q 290 190 280 190 L 250 190"
              stroke={COLORS.electricBlue}
              strokeWidth="2"
              fill="none"
            />

            {/* Main border */}
            <Rect
              x="2"
              y="2"
              width="296"
              height="246"
              stroke={COLORS.electricBlue}
              strokeWidth="1.5"
              fill="none"
              opacity="0.6"
            />
          </Svg>

          <LinearGradient
            colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.deepBlue]}
            style={styles.gradient}
          >
            {/* Close button */}
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>

            {/* Title section with icon */}
            <View style={styles.titleContainer}>
              <View style={styles.iconContainer}>
                <Text style={styles.icon}>{renderIcon()}</Text>
              </View>
              <Text style={styles.title}>{title}</Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Message */}
            <View style={styles.messageContainer}>
              {renderMessage()}
            </View>

            {/* Bottom pattern */}
            <View style={styles.bottomPattern}>
              <Svg width="80" height="40" viewBox="0 0 80 40">
                <Path
                  d="M 30 20 Q 35 10 40 20 Q 45 30 50 20"
                  stroke={COLORS.electricBlue}
                  strokeWidth="2"
                  fill="none"
                  opacity="0.5"
                />
              </Svg>
            </View>
          </LinearGradient>

          {/* Glowing aura effect */}
          <Animated.View
            style={[
              styles.glowEffect,
              {
                opacity: glowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 0.5],
                }),
              },
            ]}
          />
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width * 0.85,
    minHeight: 250,
    position: 'relative',
  },
  gradient: {
    borderRadius: 8,
    padding: 20,
    borderWidth: 2,
    borderColor: COLORS.electricBlue,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeText: {
    fontSize: 24,
    color: COLORS.textWhite,
    fontWeight: 'bold',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.glassBackground,
    borderWidth: 2,
    borderColor: COLORS.electricBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.electricBlue,
    marginVertical: 15,
    opacity: 0.5,
  },
  messageContainer: {
    paddingVertical: 20,
    paddingHorizontal: 10,
    minHeight: 80,
    justifyContent: 'center',
  },
  message: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  highlightText: {
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  bottomPattern: {
    alignItems: 'center',
    marginTop: 10,
    opacity: 0.7,
  },
  glowEffect: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 12,
    backgroundColor: COLORS.electricBlue,
    zIndex: -1,
  },
})
