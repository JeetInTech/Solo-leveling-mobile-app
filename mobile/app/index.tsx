import { useEffect } from 'react'
import { Redirect } from 'expo-router'
import { useAuth } from '../contexts/AuthContext'
import { View, ActivityIndicator, Text } from 'react-native'

export default function Index() {
  const { user, loading } = useAuth()

  useEffect(() => {
    console.log('Index: loading=', loading, 'user=', user?.email || 'null')
  }, [loading, user])

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#8a2be2" />
        <Text style={{ color: '#fff', marginTop: 16 }}>Loading...</Text>
      </View>
    )
  }

  if (!user) {
    console.log('Redirecting to login')
    return <Redirect href="/auth/login" />
  }

  console.log('Redirecting to home')
  return <Redirect href="/home" />
}
