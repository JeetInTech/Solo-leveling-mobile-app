import React, { useState, useRef, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Animated, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { COLORS } from '../../theme'
import { GlowButton, SystemNotification } from '../../components'

const { width } = Dimensions.get('window')

interface Message {
  id: string
  type: 'user' | 'assistant'
  text: string
  timestamp: Date
}

const QUICK_COMMANDS = [
  { id: 'today', label: 'Today\'s Quests', command: 'Show me today\'s quests' },
  { id: 'stats', label: 'My Stats', command: 'What are my current stats?' },
  { id: 'progress', label: 'Progress', command: 'How am I progressing?' },
  { id: 'next', label: 'Next Quest', command: 'What should I do next?' },
]

export default function VoiceAssistantScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      text: 'Greetings, Hunter. I am the System. How may I assist you today?',
      timestamp: new Date(),
    }
  ])
  const [inputText, setInputText] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const scrollViewRef = useRef<ScrollView>(null)

  // Animation values
  const micScale = useRef(new Animated.Value(1)).current
  const micGlow = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    if (isListening) {
      // Start mic animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(micScale, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(micScale, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start()

      Animated.timing(micGlow, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start()
    } else {
      micScale.setValue(1)
      micGlow.setValue(0)
    }
  }, [isListening])

  useEffect(() => {
    if (isProcessing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start()
    } else {
      pulseAnim.setValue(1)
    }
  }, [isProcessing])

  const handleVoiceInput = () => {
    if (isListening) {
      // Stop listening
      setIsListening(false)
      // Simulate voice-to-text result
      setTimeout(() => {
        setInputText('Show me my progress')
      }, 500)
    } else {
      // Start listening
      setIsListening(true)
    }
  }

  const handleSendMessage = async (text?: string) => {
    const messageText = text || inputText
    if (!messageText.trim()) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: messageText,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMessage])
    setInputText('')
    setIsProcessing(true)

    // Scroll to bottom
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true })
    }, 100)

    // Simulate AI response
    setTimeout(() => {
      const response = generateResponse(messageText)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        text: response,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, assistantMessage])
      setIsProcessing(false)

      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true })
      }, 100)
    }, 1500)
  }

  const generateResponse = (input: string): string => {
    const lowerInput = input.toLowerCase()

    if (lowerInput.includes('quest')) {
      return '[DAILY QUESTS]\n\n✓ Morning Workout - Completed\n⚪ Study Session (2h) - Pending\n⚪ Code Review - Pending\n\nYou have 2 active quests remaining today.'
    }

    if (lowerInput.includes('stats') || lowerInput.includes('stat')) {
      return '[CURRENT STATS]\n\n⚔️ Strength: 45\n🧠 Intelligence: 62\n💪 Discipline: 58\n❤️ Vitality: 50\n🎯 Focus: 55\n⚡ Skill: 48\n\nLevel: 12 | Phase: E-Rank Hunter\nTotal Points: 318'
    }

    if (lowerInput.includes('progress')) {
      return '[PROGRESS REPORT]\n\nCurrent Streak: 7 days\nQuests Completed This Week: 15/21\nLevel Progress: 78% to next level\n\nYou\'re doing well, Hunter. Keep pushing forward!'
    }

    if (lowerInput.includes('next')) {
      return '[RECOMMENDED QUEST]\n\n📚 Study Session (2 hours)\nDifficulty: Medium\nReward: +15 Intelligence\n\nThis quest will help you reach your daily goals. Shall I start the timer?'
    }

    return '[SYSTEM RESPONSE]\n\nI understand your request. As the System, I am here to guide your journey. Please specify which aspect you\'d like to explore:\n\n• Daily Quests\n• Stats & Progress\n• Achievements\n• Shadow Army'
  }

  const handleQuickCommand = (command: string) => {
    handleSendMessage(command)
  }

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
          <Text style={styles.headerTitle}>Voice Assistant</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.type === 'user' ? styles.userBubble : styles.assistantBubble
              ]}
            >
              {message.type === 'assistant' && (
                <Text style={styles.assistantLabel}>[SYSTEM]</Text>
              )}
              <Text style={styles.messageText}>{message.text}</Text>
              <Text style={styles.messageTime}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          ))}

          {isProcessing && (
            <Animated.View style={[styles.processingIndicator, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={styles.processingText}>System is processing...</Text>
            </Animated.View>
          )}
        </ScrollView>

        {/* Quick Commands */}
        <View style={styles.quickCommandsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickCommands}
          >
            {QUICK_COMMANDS.map(cmd => (
              <TouchableOpacity
                key={cmd.id}
                style={styles.quickCommandButton}
                onPress={() => handleQuickCommand(cmd.command)}
              >
                <Text style={styles.quickCommandText}>{cmd.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          {/* Voice Button */}
          <TouchableOpacity
            style={styles.voiceButtonContainer}
            onPress={handleVoiceInput}
            activeOpacity={0.8}
          >
            <Animated.View
              style={[
                styles.voiceButton,
                {
                  transform: [{ scale: micScale }],
                  shadowOpacity: micGlow,
                }
              ]}
            >
              <LinearGradient
                colors={
                  isListening
                    ? [COLORS.electricBlue, COLORS.violetPurple]
                    : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']
                }
                style={styles.voiceButtonGradient}
              >
                <Text style={styles.micIcon}>{isListening ? '⏸️' : '🎤'}</Text>
              </LinearGradient>
            </Animated.View>
            <Text style={styles.voiceLabel}>
              {isListening ? 'Listening...' : 'Tap to speak'}
            </Text>
          </TouchableOpacity>

          {/* Text Input */}
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Type your message..."
              placeholderTextColor={COLORS.textDim}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                !inputText.trim() && styles.sendButtonDisabled
              ]}
              onPress={() => handleSendMessage()}
              disabled={!inputText.trim() || isProcessing}
            >
              <Text style={styles.sendButtonText}>→</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/home')}
          >
            <Text style={styles.actionButtonText}>📊 Dashboard</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/stats')}
          >
            <Text style={styles.actionButtonText}>⚔️ Stats</Text>
          </TouchableOpacity>
        </View>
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
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 10,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.electricBlue,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
  },
  assistantLabel: {
    fontSize: 10,
    color: COLORS.electricBlue,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  messageText: {
    color: COLORS.textWhite,
    fontSize: 14,
    lineHeight: 20,
  },
  messageTime: {
    fontSize: 10,
    color: COLORS.textDim,
    marginTop: 4,
    textAlign: 'right',
  },
  processingIndicator: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.electricBlue,
  },
  processingText: {
    color: COLORS.electricBlue,
    fontSize: 12,
    fontStyle: 'italic',
  },
  quickCommandsContainer: {
    paddingVertical: 10,
  },
  quickCommands: {
    paddingHorizontal: 20,
    gap: 10,
  },
  quickCommandButton: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  quickCommandText: {
    color: COLORS.textWhite,
    fontSize: 12,
    fontWeight: '600',
  },
  inputContainer: {
    padding: 20,
    paddingBottom: 10,
  },
  voiceButtonContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  voiceButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    shadowColor: COLORS.electricBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
    elevation: 5,
  },
  voiceButtonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  micIcon: {
    fontSize: 32,
  },
  voiceLabel: {
    color: COLORS.textDim,
    fontSize: 12,
    marginTop: 8,
  },
  textInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 12,
    color: COLORS.textWhite,
    fontSize: 14,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.electricBlue,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  sendButtonText: {
    color: COLORS.textWhite,
    fontSize: 20,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: COLORS.textWhite,
    fontSize: 12,
    fontWeight: '600',
  },
})
