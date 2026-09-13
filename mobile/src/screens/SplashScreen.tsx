import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen() {
  return (
    <LinearGradient colors={['#FFFDF8', '#F7F1E8']} style={styles.container}>
      <View style={styles.logoCircle}>
        <Ionicons name='medical' size={48} color='#0087E8' />
      </View>

      <Text style={styles.title}>HealthCare</Text>
      <Text style={styles.subtitle}>Đặt lịch chăm sóc sức khỏe</Text>

      <ActivityIndicator
        size='large'
        color='#0087E8'
        style={{ marginTop: 30 }}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0087E8',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});
