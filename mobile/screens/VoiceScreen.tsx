import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { COLORS } from '../theme'
import { GlowButton } from '../components'

type NavigationProp = NativeStackNavigationProp<any>;

export default function VoiceScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [inputText, setInputText] = useState('')

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.deepBlue, COLORS.backgroundDark, COLORS.background]} style={styles.gradient}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Voice Assistant</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <View style={styles.messageCard}>
            <Text style={styles.systemLabel}>[SYSTEM]</Text>
            <Text style={styles.messageText}>Greetings, Hunter. I am the System. How may I assist you today?</Text>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Ask me anything..."
            placeholderTextColor={COLORS.textDim}
            value={inputText}
            onChangeText={setInputText}
            multiline
          />

          <GlowButton
            title="Send Message"
            onPress={() => setInputText('')}
            variant="primary"
            style={styles.button}
          />
        </ScrollView>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  gradient: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60 },
  backButton: { padding: 8 },
  backButtonText: { fontSize: 16, color: COLORS.electricBlue, fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textWhite },
  scrollView: { flex: 1 },
  content: { padding: 20 },
  messageCard: { backgroundColor: COLORS.cardDark, borderRadius: 12, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: COLORS.electricBlue },
  systemLabel: { fontSize: 12, color: COLORS.electricBlue, fontWeight: 'bold', marginBottom: 8 },
  messageText: { fontSize: 16, color: COLORS.textWhite, lineHeight: 24 },
  input: { backgroundColor: COLORS.cardDark, borderRadius: 12, padding: 16, fontSize: 16, color: COLORS.textWhite, borderWidth: 1, borderColor: COLORS.electricBlue, marginBottom: 20, minHeight: 100, textAlignVertical: 'top' },
  button: { marginTop: 10 },
})

