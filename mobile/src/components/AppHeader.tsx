import React, { useMemo } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

interface AppHeaderProps {
  title: string;
  navigation: any;
  fallbackRoute?: string;
}

export default function AppHeader({
  title,
  navigation,
  fallbackRoute = 'Home',
}: AppHeaderProps) {
  const { colors, isDark, toggleTheme } = useAppTheme();

  const { width } = useWindowDimensions();

  const desktop = width >= 920;

  const styles = useMemo(
    () => createStyles(colors, desktop),
    [colors, desktop],
  );

  const goBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(fallbackRoute);
    }
  };

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole='button'
        accessibilityLabel='Go back'
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        onPress={goBack}
      >
        <Ionicons name='arrow-back' size={26} color={colors.primary} />
      </Pressable>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <Pressable
        accessibilityRole='button'
        accessibilityLabel={
          isDark ? 'Switch to light mode' : 'Switch to dark mode'
        }
        style={({ pressed }) => [
          styles.rightPlaceholder,
          styles.themeButton,
          pressed && styles.pressed,
        ]}
        onPress={toggleTheme}
      >
        <Ionicons
          name={isDark ? 'sunny-outline' : 'moon-outline'}
          size={25}
          color={isDark ? colors.gold : colors.primary}
        />
      </Pressable>
    </View>
  );
}

const createStyles = (colors: ThemeColors, desktop: boolean) =>
  StyleSheet.create({
    header: {
      minHeight: desktop ? 90 : 76,

      backgroundColor: colors.header,

      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',

      paddingHorizontal: desktop ? 28 : 16,
      paddingVertical: 12,

      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    backButton: {
      width: 52,
      height: 52,

      borderRadius: 17,

      backgroundColor: colors.primarySoft,

      alignItems: 'center',
      justifyContent: 'center',

      borderWidth: 1,
      borderColor: colors.border,
    },

    title: {
      flex: 1,

      textAlign: 'center',

      fontSize: desktop ? 27 : 22,
      fontWeight: '800',

      color: colors.text,

      marginHorizontal: 12,
    },

    rightPlaceholder: {
      width: 52,
      height: 52,
    },

    themeButton: {
      borderRadius: 17,

      backgroundColor: colors.surfaceSecondary,

      alignItems: 'center',
      justifyContent: 'center',

      borderWidth: 1,
      borderColor: colors.border,
    },

    pressed: {
      opacity: 0.75,
    },
  });
