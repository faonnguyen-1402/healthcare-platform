import React, { useEffect, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

export default function SplashScreen() {
  const { colors } = useAppTheme();

  const styles = React.useMemo(() => createStyles(colors), [colors]);

  const scale = useRef(new Animated.Value(1)).current;

  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fadeAnimation = Animated.timing(opacity, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    });

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.05,
          duration: 850,
          useNativeDriver: true,
        }),

        Animated.timing(scale, {
          toValue: 1,
          duration: 850,
          useNativeDriver: true,
        }),
      ]),
    );

    fadeAnimation.start();
    pulseAnimation.start();

    return () => {
      fadeAnimation.stop();
      pulseAnimation.stop();
    };
  }, [scale, opacity]);

  return (
    <LinearGradient
      colors={[
        colors.background,
        colors.backgroundSecondary,
        colors.background,
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* BACKGROUND DECORATION */}

      <View pointerEvents='none' style={styles.circleOne} />

      <View pointerEvents='none' style={styles.circleTwo} />

      {/* LOGO */}

      <Animated.View
        style={[
          styles.content,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      >
        <View style={styles.outerRing}>
          <LinearGradient
            colors={['#0875D1', '#0756B8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoCircle}
          >
            <Ionicons name='medical' size={45} color='#FFFFFF' />
          </LinearGradient>
        </View>

        <Text style={styles.title}>HealthCare</Text>

        <Text style={styles.subtitle}>Đặt lịch chăm sóc sức khỏe</Text>
      </Animated.View>

      {/* LOADING */}

      <View style={styles.loadingContainer}>
        <ActivityIndicator size='large' color={colors.primary} />

        <Text style={styles.loadingText}>
          Preparing your healthcare portal...
        </Text>
      </View>

      {/* FOOTER */}

      <View style={styles.footer}>
        <Ionicons
          name='shield-checkmark-outline'
          size={17}
          color={colors.primary}
        />

        <Text style={styles.footerText}>Your health, our priority.</Text>
      </View>
    </LinearGradient>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      overflow: 'hidden',
      paddingHorizontal: 25,
    },

    circleOne: {
      position: 'absolute',
      width: 450,
      height: 450,
      borderRadius: 225,
      top: -180,
      right: -140,
      backgroundColor: colors.primarySoft,
      opacity: 0.6,
    },

    circleTwo: {
      position: 'absolute',
      width: 360,
      height: 360,
      borderRadius: 180,
      bottom: -140,
      left: -110,
      backgroundColor: colors.primarySoft,
      opacity: 0.5,
    },

    content: {
      alignItems: 'center',
      justifyContent: 'center',
    },

    outerRing: {
      width: 124,
      height: 124,
      borderRadius: 40,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
    },

    logoCircle: {
      width: 96,
      height: 96,
      borderRadius: 30,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colors.shadow,
      shadowOpacity: 0.15,
      shadowRadius: 15,
      shadowOffset: {
        width: 0,
        height: 7,
      },
      elevation: 4,
    },

    title: {
      fontSize: 32,
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.7,
      marginBottom: 8,
    },

    subtitle: {
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 23,
    },

    loadingContainer: {
      alignItems: 'center',
      marginTop: 30,
    },

    loadingText: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 13,
      textAlign: 'center',
    },

    footer: {
      position: 'absolute',
      bottom: 30,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },

    footerText: {
      color: colors.textMuted,
      fontSize: 12,
    },
  });
