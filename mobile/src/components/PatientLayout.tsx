import React, { ReactNode, useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { clearAuth, getUser, StoredUser } from '../storage/authStorage';

interface PatientLayoutProps {
  navigation: any;

  title: string;

  subtitle?: string;

  children: ReactNode;

  showBack?: boolean;
}

export default function PatientLayout({
  navigation,

  title,

  subtitle,

  children,

  showBack = true,
}: PatientLayoutProps) {
  const { width } = useWindowDimensions();

  const desktop = width >= 920;

  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    getUser().then(setUser);
  }, []);

  const logout = async () => {
    await clearAuth();

    navigation.reset({
      index: 0,

      routes: [
        {
          name: 'Login',
        },
      ],
    });
  };

  const back = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Home');
    }
  };

  const menu = [
    {
      label: 'Overview',

      icon: 'grid-outline',

      route: 'Home',
    },

    {
      label: 'Find Doctors',

      icon: 'people-outline',

      route: 'Doctors',
    },

    {
      label: 'Appointments',

      icon: 'calendar-outline',

      route: 'Appointments',
    },

    {
      label: 'Medical History',

      icon: 'document-text-outline',

      route: 'MedicalHistory',
    },

    {
      label: 'Notifications',

      icon: 'notifications-outline',

      route: 'Notifications',
    },

    {
      label: 'Profile',

      icon: 'person-circle-outline',

      route: 'Profile',
    },
  ];

  return (
    <View style={styles.root}>
      {desktop && (
        <View style={styles.sidebar}>
          <View style={styles.brand}>
            <View style={styles.brandLogo}>
              <Ionicons name='medical' size={24} color='#fff' />
            </View>

            <View>
              <Text style={styles.brandName}>HealthCare</Text>

              <Text style={styles.brandSub}>Patient Portal</Text>
            </View>
          </View>

          <View style={styles.menuContainer}>
            {menu.map((item) => (
              <Pressable
                key={item.route}
                style={styles.menuItem}
                onPress={() => navigation.navigate(item.route)}
              >
                <View style={styles.menuIcon}>
                  <Ionicons name={item.icon as any} size={21} color='#0087E8' />
                </View>

                <Text style={styles.menuText}>{item.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.sidebarBottom}>
            <Pressable style={styles.logoutButton} onPress={logout}>
              <Ionicons name='log-out-outline' size={20} color='#D94C4C' />

              <Text style={styles.logoutText}>Sign out</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={styles.main}>
        <View style={styles.topbar}>
          <View style={styles.titleSection}>
            {showBack && (
              <Pressable style={styles.backButton} onPress={back}>
                <Ionicons name='arrow-back' size={22} color='#0087E8' />
              </Pressable>
            )}

            <View>
              <Text style={styles.pageTitle}>{title}</Text>

              {subtitle && <Text style={styles.pageSubtitle}>{subtitle}</Text>}
            </View>
          </View>

          <View style={styles.userBox}>
            <View style={styles.userAvatar}>
              <Text style={styles.avatarText}>
                {user?.fullName?.charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>

            {desktop && (
              <View>
                <Text style={styles.userName}>{user?.fullName || 'User'}</Text>

                <Text style={styles.userRole}>Patient</Text>
              </View>
            )}
          </View>
        </View>

        {!desktop && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.mobileMenu}
            contentContainerStyle={styles.mobileMenuContent}
          >
            {menu.map((item) => (
              <Pressable
                key={item.route}
                style={styles.mobileMenuItem}
                onPress={() => navigation.navigate(item.route)}
              >
                <Ionicons name={item.icon as any} size={18} color='#0087E8' />

                <Text style={styles.mobileMenuText}>{item.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentInner}>{children}</View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,

    flexDirection: 'row',

    backgroundColor: '#F5F8FB',
  },

  sidebar: {
    width: 275,

    backgroundColor: '#FFFFFF',

    borderRightWidth: 1,

    borderRightColor: '#E8EDF2',

    paddingHorizontal: 18,

    paddingTop: 28,

    paddingBottom: 20,
  },

  brand: {
    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 8,

    marginBottom: 38,
  },

  brandLogo: {
    width: 48,

    height: 48,

    borderRadius: 15,

    backgroundColor: '#0087E8',

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: 12,
  },

  brandName: {
    fontSize: 19,

    fontWeight: '800',

    color: '#18212B',
  },

  brandSub: {
    fontSize: 12,

    color: '#8B96A0',

    marginTop: 2,
  },

  menuContainer: {
    flex: 1,
  },

  menuItem: {
    height: 56,

    borderRadius: 16,

    paddingHorizontal: 11,

    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 8,
  },

  menuIcon: {
    width: 39,

    height: 39,

    borderRadius: 12,

    backgroundColor: '#EEF7FF',

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: 11,
  },

  menuText: {
    color: '#46515C',

    fontWeight: '700',

    fontSize: 14,
  },

  sidebarBottom: {
    borderTopWidth: 1,

    borderTopColor: '#EEF1F3',

    paddingTop: 15,
  },

  logoutButton: {
    height: 48,

    borderRadius: 14,

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 13,

    gap: 9,
  },

  logoutText: {
    color: '#D94C4C',

    fontSize: 14,

    fontWeight: '700',
  },

  main: {
    flex: 1,
  },

  topbar: {
    minHeight: 86,

    backgroundColor: '#FFFFFF',

    borderBottomWidth: 1,

    borderBottomColor: '#E8EDF2',

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    paddingHorizontal: 28,

    paddingVertical: 13,
  },

  titleSection: {
    flexDirection: 'row',

    alignItems: 'center',
  },

  backButton: {
    width: 44,

    height: 44,

    borderRadius: 14,

    backgroundColor: '#EEF7FF',

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: 13,
  },

  pageTitle: {
    fontSize: 23,

    fontWeight: '800',

    color: '#19232E',
  },

  pageSubtitle: {
    color: '#8A96A1',

    fontSize: 13,

    marginTop: 3,
  },

  userBox: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 10,
  },

  userAvatar: {
    width: 45,

    height: 45,

    borderRadius: 14,

    backgroundColor: '#0087E8',

    alignItems: 'center',

    justifyContent: 'center',
  },

  avatarText: {
    color: '#fff',

    fontWeight: '800',

    fontSize: 17,
  },

  userName: {
    color: '#26323E',

    fontWeight: '800',

    fontSize: 14,
  },

  userRole: {
    color: '#98A2AC',

    fontSize: 11,

    marginTop: 2,
  },

  mobileMenu: {
    maxHeight: 66,

    backgroundColor: '#FFFFFF',

    borderBottomWidth: 1,

    borderBottomColor: '#E8EDF2',
  },

  mobileMenuContent: {
    paddingHorizontal: 13,

    paddingVertical: 9,

    gap: 8,
  },

  mobileMenuItem: {
    height: 43,

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 13,

    borderRadius: 13,

    backgroundColor: '#F3F8FC',

    gap: 7,
  },

  mobileMenuText: {
    fontSize: 12,

    color: '#4A5966',

    fontWeight: '700',
  },

  contentScroll: {
    flex: 1,
  },

  content: {
    padding: 28,
  },

  contentInner: {
    width: '100%',

    maxWidth: 1200,

    alignSelf: 'center',
  },
});
