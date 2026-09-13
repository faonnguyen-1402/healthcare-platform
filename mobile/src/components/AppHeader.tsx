import React from 'react';

import { View, Text, StyleSheet, Pressable } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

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
  const goBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(fallbackRoute);
    }
  };

  return (
    <View style={styles.header}>
      <Pressable style={styles.backButton} onPress={goBack}>
        <Ionicons name='arrow-back' size={23} color='#0087E8' />
      </Pressable>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.rightPlaceholder} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    backgroundColor: '#FFFDF8',

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    paddingHorizontal: 18,

    borderBottomWidth: 1,
    borderBottomColor: '#F0E8DF',
  },

  backButton: {
    width: 42,
    height: 42,

    borderRadius: 21,

    backgroundColor: '#EEF7FF',

    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    flex: 1,

    textAlign: 'center',

    fontSize: 18,
    fontWeight: '800',

    color: '#222',

    marginHorizontal: 12,
  },

  rightPlaceholder: {
    width: 42,
    height: 42,
  },
});
