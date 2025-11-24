import { Stack } from 'expo-router'
import { AuthProvider } from '../contexts/AuthContext'
import { StatusBar } from 'expo-status-bar'

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/signup" />
        <Stack.Screen name="home" />
      </Stack>
    </AuthProvider>
  )
}
