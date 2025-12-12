import React, {useEffect} from 'react';
import {View, ActivityIndicator, Text, StyleSheet} from 'react-native';
import {useAuth} from '../contexts/AuthContext';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

type NavigationProp = NativeStackNavigationProp<any>;

export default function IndexScreen() {
  const {user, loading} = useAuth();
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    console.log('Index: loading=', loading, 'user=', user?.email || 'null');

    if (!loading) {
      if (!user) {
        console.log('Navigating to Login');
        navigation.replace('Login');
      } else {
        console.log('Navigating to Home');
        navigation.replace('Home');
      }
    }
  }, [loading, user, navigation]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#8a2be2" />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#fff',
    marginTop: 16,
  },
});

