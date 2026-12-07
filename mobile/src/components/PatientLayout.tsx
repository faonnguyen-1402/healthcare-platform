import React, { ReactNode, useEffect, useMemo, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';

import { clearAuth, getUser, StoredUser } from '../storage/authStorage';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

interface PatientLayoutProps {
  navigation: any;
  title: string;
  subtitle?: string;
  children: ReactNode;
  showBack?: boolean;
  scrollContent?: boolean;
}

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

export default function PatientLayout({
  navigation,
  title,
  subtitle,
  children,
  showBack = true,
  scrollContent = true,
}: PatientLayoutProps) {
  const { width, height } = useWindowDimensions();

  const desktop = width >= 920;

  const compact = height < 710;

  const compactDesktop = width < 1200;

  const route = useRoute();

  const { colors, isDark, toggleTheme } = useAppTheme();

  const styles = useMemo(
    () => createStyles(colors, desktop, compact),
    [colors, desktop, compact],
  );

  const [user, setUser] = useState<StoredUser | null>(null);

  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    getUser()
      .then((currentUser) => {
        if (mounted) {
          setUser(currentUser);
        }
      })
      .catch((error) => {
        console.log('GET USER ERROR:', error);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const logout = async () => {
    await clearAuth();

    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  const back = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Home');
    }
  };

  const isActive = (name: string) =>
    route.name === name ||
    (name === 'Doctors' && ['DoctorDetail', 'Booking'].includes(route.name));

  return (
    <View style={styles.root}>
      {/* DESKTOP SIDEBAR */}

      {desktop && (
        <View style={styles.sidebar}>
          <View style={styles.brand}>
            <LinearGradient
              colors={['#087FDF', '#0756B8']}
              style={styles.brandLogo}
            >
              <Ionicons name='medical' size={25} color='#FFFFFF' />
            </LinearGradient>

            <View style={styles.brandInfo}>
              <Text style={styles.brandName}>HealthCare</Text>

              <Text style={styles.brandSub}>Patient Portal</Text>
            </View>
          </View>

          <Text style={styles.menuHeading}>WORKSPACE</Text>

          <ScrollView
            style={styles.menuContainer}
            contentContainerStyle={styles.menuScrollContent}
            showsVerticalScrollIndicator={true}
          >
            {menu.map((item) => {
              const active = isActive(item.route);

              return (
                <Pressable
                  key={item.route}
                  accessibilityRole='button'
                  accessibilityState={{
                    selected: active,
                  }}
                  onHoverIn={() => setHoveredMenu(item.route)}
                  onHoverOut={() => setHoveredMenu(null)}
                  onPress={() => navigation.navigate(item.route)}
                  style={({ pressed }) => [
                    styles.menuItem,

                    hoveredMenu === item.route && styles.menuHovered,

                    active && styles.menuActive,

                    pressed && styles.pressed,
                  ]}
                >
                  {active && <View style={styles.activeIndicator} />}

                  <View
                    style={[
                      styles.menuIcon,

                      active && {
                        backgroundColor: colors.surface,
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.icon as any}
                      size={20}
                      color={colors.primary}
                    />
                  </View>

                  <Text
                    style={[styles.menuText, active && styles.menuTextActive]}
                  >
                    {item.label}
                  </Text>

                  {active && (
                    <Ionicons
                      name='chevron-forward'
                      size={15}
                      color={colors.primary}
                    />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          {/* SIDEBAR BOTTOM */}

          <View style={styles.sidebarBottom}>
            <View style={styles.appearanceCard}>
              <View style={styles.appearanceIcon}>
                <Ionicons
                  name={isDark ? 'moon-outline' : 'sunny-outline'}
                  size={20}
                  color={isDark ? colors.primary : colors.warning}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.appearanceTitle}>Appearance</Text>

                <Text style={styles.appearanceSubtitle}>
                  {isDark ? 'Dark mode' : 'Light mode'}
                </Text>
              </View>

              <Pressable
                accessibilityRole='switch'
                accessibilityLabel='Dark mode'
                accessibilityState={{
                  checked: isDark,
                }}
                onPress={toggleTheme}
                hitSlop={8}
                style={[
                  styles.themeSwitch,

                  isDark && {
                    backgroundColor: '#0875D1',
                  },
                ]}
              >
                <View
                  style={[
                    styles.switchThumb,

                    isDark && {
                      alignSelf: 'flex-end',
                    },
                  ]}
                />
              </Pressable>
            </View>

            <Pressable
              accessibilityRole='button'
              onPress={logout}
              style={({ pressed }) => [
                styles.logoutButton,

                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name='log-out-outline'
                size={22}
                color={colors.danger}
              />

              <Text style={styles.logoutText}>Sign out</Text>
            </Pressable>

            <Text style={styles.footerText}>HealthCare Patient Portal</Text>
          </View>
        </View>
      )}

      {/* MAIN CONTENT */}

      <View style={styles.main}>
        <LinearGradient
          pointerEvents='none'
          colors={[
            colors.background,
            colors.backgroundSecondary,
            colors.background,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* TOP BAR */}

        <View style={styles.topbar}>
          <View style={styles.titleSection}>
            {showBack && (
              <Pressable
                accessibilityRole='button'
                accessibilityLabel='Go back'
                onPress={back}
                style={({ pressed }) => [
                  styles.backButton,

                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name='arrow-back' size={22} color={colors.primary} />
              </Pressable>
            )}

            <View
              style={{
                flex: 1,
                minWidth: 0,
              }}
            >
              <Text style={styles.pageTitle}>{title}</Text>

              {!!subtitle && (
                <Text style={styles.pageSubtitle}>{subtitle}</Text>
              )}
            </View>
          </View>

          {/* HEADER ACTIONS */}

          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole='button'
              accessibilityLabel={
                isDark ? 'Switch to light mode' : 'Switch to dark mode'
              }
              onPress={toggleTheme}
              style={({ pressed }) => [
                styles.headerButton,

                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={22}
                color={isDark ? colors.gold : colors.primary}
              />
            </Pressable>

            {desktop && (
              <Pressable
                accessibilityRole='button'
                accessibilityLabel='Notifications'
                onPress={() => navigation.navigate('Notifications')}
                style={({ pressed }) => [
                  styles.headerButton,

                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name='notifications-outline'
                  size={22}
                  color={colors.textSecondary}
                />
              </Pressable>
            )}

            <Pressable
              accessibilityRole='button'
              accessibilityLabel='Open profile'
              onPress={() => navigation.navigate('Profile')}
              style={({ pressed }) => [
                styles.userBox,

                pressed && styles.pressed,
              ]}
            >
              <LinearGradient
                colors={['#087FDF', '#0756B8']}
                style={styles.userAvatar}
              >
                <Text style={styles.avatarText}>
                  {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </LinearGradient>

              {desktop && !compactDesktop && (
                <View style={{ maxWidth: 155 }}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {user?.fullName || 'User'}
                  </Text>

                  <Text style={styles.userRole}>Patient</Text>
                </View>
              )}

              {desktop && !compactDesktop && (
                <Ionicons
                  name='chevron-down'
                  size={15}
                  color={colors.textMuted}
                />
              )}
            </Pressable>
          </View>
        </View>

        {/* MOBILE NAVIGATION */}

        {!desktop && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.mobileMenu}
            contentContainerStyle={styles.mobileMenuContent}
          >
            {menu.map((item) => {
              const active = isActive(item.route);

              return (
                <Pressable
                  key={item.route}
                  accessibilityRole='button'
                  accessibilityState={{
                    selected: active,
                  }}
                  onPress={() => navigation.navigate(item.route)}
                  style={({ pressed }) => [
                    styles.mobileMenuItem,

                    active && styles.mobileMenuItemActive,

                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={20}
                    color={colors.primary}
                  />

                  <Text
                    style={[
                      styles.mobileMenuText,

                      active && styles.menuTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}

            <Pressable
              accessibilityRole='button'
              onPress={logout}
              style={[
                styles.mobileMenuItem,

                {
                  backgroundColor: colors.dangerSoft,
                },
              ]}
            >
              <Ionicons
                name='log-out-outline'
                size={20}
                color={colors.danger}
              />

              <Text
                style={[
                  styles.mobileMenuText,

                  {
                    color: colors.danger,
                  },
                ]}
              >
                Sign out
              </Text>
            </Pressable>
          </ScrollView>
        )}

        {/* PAGE CONTENT */}

        {scrollContent ? (
          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps='handled'
          >
            <View style={styles.contentInner}>{children}</View>
          </ScrollView>
        ) : (
          <View style={[styles.contentScroll, styles.fixedContent]}>
            <View
              style={[
                styles.contentInner,

                {
                  flex: 1,
                  minHeight: 0,
                },
              ]}
            >
              {children}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const createStyles = (
  colors: ThemeColors,
  desktop: boolean,
  compact: boolean,
) =>
  StyleSheet.create({
    root: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: colors.background,
    },

    sidebar: {
      width: 245,
      backgroundColor: colors.sidebar,
      borderRightWidth: 1,
      borderRightColor: colors.border,
      paddingHorizontal: 13,
      paddingTop: compact ? 14 : 22,
      paddingBottom: 12,
    },

    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 7,
      marginBottom: compact ? 17 : 25,
      gap: 11,
    },

    brandLogo: {
      width: 46,
      height: 46,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },

    brandInfo: {
      flex: 1,
      minWidth: 0,
    },

    brandName: {
      fontSize: 21,
      fontWeight: '800',
      letterSpacing: -0.5,
      color: colors.text,
    },

    brandSub: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 3,
    },

    menuHeading: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 1.5,
      marginLeft: 11,
      marginBottom: compact ? 6 : 10,
    },

    menuContainer: {
      flex: 1,
      minHeight: 0,
    },

    menuScrollContent: {
      paddingBottom: 6,
    },

    menuItem: {
      minHeight: 48,
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: compact ? 4 : 5,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: compact ? 3 : 5,
      borderWidth: 1,
      borderColor: 'transparent',
      overflow: 'hidden',
    },

    menuHovered: {
      backgroundColor: colors.surfaceHover,
    },

    menuActive: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.border,
    },

    activeIndicator: {
      position: 'absolute',
      left: 0,
      top: 9,
      bottom: 9,
      width: 3,
      borderRadius: 3,
      backgroundColor: colors.primary,
    },

    menuIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },

    menuText: {
      flex: 1,
      color: colors.textSecondary,
      fontWeight: '600',
      fontSize: 14,
    },

    menuTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },

    sidebarBottom: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 9,
    },

    appearanceCard: {
      minHeight: 54,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceSecondary,
      padding: 8,
      borderRadius: 13,
      gap: 8,
      marginBottom: 8,
    },

    appearanceIcon: {
      width: 33,
      height: 33,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },

    appearanceTitle: {
      color: colors.text,
      fontWeight: '700',
      fontSize: 13,
    },

    appearanceSubtitle: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 3,
    },

    themeSwitch: {
      width: 40,
      height: 24,
      padding: 3,
      borderRadius: 20,
      backgroundColor: '#94A3B8',
      justifyContent: 'center',
    },

    switchThumb: {
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: '#FFFFFF',
      alignSelf: 'flex-start',
    },

    logoutButton: {
      minHeight: 44,
      borderRadius: 12,
      backgroundColor: colors.dangerSoft,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      gap: 10,
    },

    logoutText: {
      color: colors.danger,
      fontSize: 14,
      fontWeight: '700',
    },

    footerText: {
      color: colors.textMuted,
      fontSize: 10,
      textAlign: 'center',
      marginTop: 10,
    },

    main: {
      flex: 1,
      minWidth: 0,
      minHeight: 0,
    },

    topbar: {
      minHeight: 76,
      backgroundColor: colors.header,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: desktop ? 24 : 12,
      paddingVertical: 10,
      gap: desktop ? 16 : 8,
    },

    titleSection: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
    },

    backButton: {
      width: 44,
      height: 44,
      borderRadius: 13,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: desktop ? 12 : 8,
    },

    pageTitle: {
      fontSize: desktop ? 26 : 21,
      fontWeight: '800',
      letterSpacing: -0.5,
      color: colors.text,
    },

    pageSubtitle: {
      color: colors.textMuted,
      fontSize: desktop ? 14 : 12,
      lineHeight: 19,
      marginTop: 4,
    },

    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: desktop ? 10 : 6,
    },

    headerButton: {
      width: 44,
      height: 44,
      borderRadius: 13,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },

    userBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },

    userAvatar: {
      width: 44,
      height: 44,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },

    avatarText: {
      color: '#FFFFFF',
      fontWeight: '800',
      fontSize: 18,
    },

    userName: {
      color: colors.text,
      fontWeight: '700',
      fontSize: 14,
    },

    userRole: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 3,
    },

    mobileMenu: {
      flexGrow: 0,
      maxHeight: 66,
      backgroundColor: colors.header,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    mobileMenuContent: {
      paddingHorizontal: 12,
      paddingVertical: 9,
      alignItems: 'center',
      gap: 8,
    },

    mobileMenuItem: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 7,
    },

    mobileMenuItemActive: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
    },

    mobileMenuText: {
      fontSize: 13,
      color: colors.textSecondary,
      fontWeight: '600',
    },

    contentScroll: {
      flex: 1,
      minHeight: 0,
    },

    content: {
      padding: desktop ? 24 : 14,
      paddingBottom: 30,
    },

    fixedContent: {
      paddingHorizontal: desktop ? 24 : 14,
      paddingTop: desktop ? 24 : 14,
    },

    contentInner: {
      width: '100%',
      maxWidth: 1440,
      alignSelf: 'center',
    },

    pressed: {
      opacity: 0.75,
    },
  });
