import React, { useCallback, useEffect, useMemo, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import API from '../services/api';
import { Doctor } from '../types/doctor';

import { getUser, StoredUser } from '../storage/authStorage';

import PatientLayout from '../components/PatientLayout';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

export default function HomeScreen({ navigation }: any) {
  const { width } = useWindowDimensions();

  const desktop = width >= 920;
  const showHeroGraphic = width >= 1100;
  const smallMobile = width < 600;

  const { colors, isDark } = useAppTheme();

  const styles = useMemo(
    () => createStyles(colors, desktop, smallMobile),
    [colors, desktop, smallMobile],
  );

  const [user, setUser] = useState<StoredUser | null>(null);

  const [doctors, setDoctors] = useState<Doctor[]>([]);

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState('');

  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      const currentUser = await getUser();

      setUser(currentUser);

      const response = await API.get('/doctors');

      if (!Array.isArray(response.data)) {
        throw new Error('Invalid doctors response');
      }

      setDoctors(response.data);
    } catch (error) {
      console.log('HOME ERROR:', error);

      setErrorMessage('Unable to load doctors. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dateText = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const stats = [
    {
      key: 'doctors',
      icon: 'people-outline',
      value: loading && doctors.length === 0 ? '—' : doctors.length.toString(),
      label: 'Available Doctors',
      description: 'Find your specialist',
      route: 'Doctors',
      color: colors.primary,
      background: colors.primarySoft,
    },
    {
      key: 'appointments',
      icon: 'calendar-outline',
      value: 'View',
      label: 'My Appointments',
      description: 'Manage your bookings',
      route: 'Appointments',
      color: colors.warning,
      background: colors.warningSoft,
    },
    {
      key: 'notifications',
      icon: 'notifications-outline',
      value: 'Check',
      label: 'Notifications',
      description: 'Stay informed',
      route: 'Notifications',
      color: colors.success,
      background: colors.successSoft,
    },
  ];

  return (
    <PatientLayout
      navigation={navigation}
      title='Overview'
      subtitle='Your personal healthcare dashboard'
      showBack={false}
    >
      {/* WELCOME SECTION */}

      <View style={styles.welcomeRow}>
        <View style={styles.welcomeInfo}>
          <Text style={styles.welcomeTitle}>
            Welcome back, {user?.fullName || 'Patient'}
          </Text>

          <Text style={styles.welcomeSubtitle}>
            Take care of your health, every day.
          </Text>
        </View>

        <View style={styles.dateBox}>
          <Ionicons
            name='calendar-clear-outline'
            size={18}
            color={colors.primary}
          />

          <Text style={styles.dateText}>{dateText}</Text>
        </View>
      </View>

      {/* HERO BANNER */}

      <LinearGradient
        colors={[colors.heroStart, colors.heroMiddle, colors.heroEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View pointerEvents='none' style={styles.heroCircleOne} />

        <View pointerEvents='none' style={styles.heroCircleTwo} />

        <View pointerEvents='none' style={styles.heroCircleThree} />

        <View style={styles.heroText}>
          <View style={styles.heroBadge}>
            <Ionicons name='heart-outline' size={16} color='#FFFFFF' />

            <Text style={styles.heroBadgeText}>YOUR HEALTH COMES FIRST</Text>
          </View>

          <Text style={styles.heroHello}>
            Good day, {user?.fullName || 'Patient'} 👋
          </Text>

          <Text style={styles.heroTitle}>
            Your health, beautifully organized.
          </Text>

          <Text style={styles.heroDescription}>
            Search trusted doctors, choose an available schedule and manage your
            medical appointments in one place.
          </Text>

          <Pressable
            accessibilityRole='button'
            onPress={() => navigation.navigate('Doctors')}
            style={({ pressed }) => [
              styles.heroButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name='search-outline' size={19} color='#0756B8' />

            <Text style={styles.heroButtonText}>Find a Doctor</Text>

            <Ionicons name='arrow-forward' size={18} color='#0756B8' />
          </Pressable>
        </View>

        {showHeroGraphic && (
          <View style={styles.heroGraphic}>
            <View style={styles.heroGraphicRing}>
              <View style={styles.heroBigIcon}>
                <Ionicons name='medkit' size={78} color='#0875D1' />
              </View>
            </View>

            <View style={styles.floatingHeart}>
              <Ionicons name='heart' size={25} color='#F05A72' />
            </View>

            <View style={styles.floatingPulse}>
              <Ionicons name='pulse' size={26} color='#078F75' />
            </View>

            <View style={styles.heroCareLabel}>
              <Ionicons name='shield-checkmark' size={16} color='#6EE7B7' />

              <Text style={styles.heroCareLabelText}>Care made simple</Text>
            </View>
          </View>
        )}
      </LinearGradient>

      {/* STATISTICS */}

      <View style={styles.statsGrid}>
        {stats.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole='button'
            onHoverIn={() => setHoveredCard(item.key)}
            onHoverOut={() => setHoveredCard(null)}
            onPress={() => navigation.navigate(item.route)}
            style={({ pressed }) => [
              styles.statCard,
              hoveredCard === item.key && styles.cardHovered,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.statTop}>
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: item.background,
                  },
                ]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={24}
                  color={item.color}
                />
              </View>

              <View style={styles.statArrow}>
                <Ionicons
                  name='arrow-up-outline'
                  size={17}
                  color={colors.textMuted}
                  style={{
                    transform: [{ rotate: '45deg' }],
                  }}
                />
              </View>
            </View>

            <Text style={styles.statValue}>{item.value}</Text>

            <Text style={styles.statLabel}>{item.label}</Text>

            <Text style={styles.statDescription}>{item.description}</Text>
          </Pressable>
        ))}
      </View>

      {/* RECOMMENDED DOCTORS */}

      <View style={styles.sectionHeader}>
        <View style={styles.sectionInfo}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIndicator} />

            <Text style={styles.sectionTitle}>Recommended Doctors</Text>
          </View>

          <Text style={styles.sectionSub}>
            Highly rated healthcare professionals
          </Text>
        </View>

        <View style={styles.sectionActions}>
          <Pressable
            accessibilityRole='button'
            accessibilityLabel='Refresh doctors'
            disabled={loading}
            onPress={load}
            style={({ pressed }) => [
              styles.refreshButton,
              pressed && styles.pressed,
              loading && styles.disabledButton,
            ]}
          >
            <Ionicons name='refresh-outline' size={20} color={colors.primary} />
          </Pressable>

          <Pressable
            accessibilityRole='button'
            onPress={() => navigation.navigate('Doctors')}
            style={({ pressed }) => [
              styles.viewAllButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.viewAll}>View all</Text>

            <Ionicons name='arrow-forward' size={17} color={colors.primary} />
          </Pressable>
        </View>
      </View>

      {/* LOADING */}

      {loading && (
        <View style={styles.stateCard}>
          <ActivityIndicator size='large' color={colors.primary} />

          <Text style={styles.stateTitle}>Loading doctors</Text>

          <Text style={styles.stateDescription}>
            Getting your healthcare information...
          </Text>
        </View>
      )}

      {/* ERROR */}

      {!loading && !!errorMessage && (
        <View style={styles.stateCard}>
          <View style={styles.errorIcon}>
            <Ionicons
              name='alert-circle-outline'
              size={30}
              color={colors.danger}
            />
          </View>

          <Text style={styles.stateTitle}>Something went wrong</Text>

          <Text style={styles.stateDescription}>{errorMessage}</Text>

          <Pressable
            accessibilityRole='button'
            onPress={load}
            style={styles.retryButton}
          >
            <Ionicons name='refresh-outline' size={18} color='#FFFFFF' />

            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {/* EMPTY STATE */}

      {!loading && !errorMessage && doctors.length === 0 && (
        <View style={styles.stateCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name='people-outline' size={30} color={colors.primary} />
          </View>

          <Text style={styles.stateTitle}>No doctors available</Text>

          <Text style={styles.stateDescription}>Please check again later.</Text>

          <Pressable
            accessibilityRole='button'
            onPress={load}
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>Refresh</Text>
          </Pressable>
        </View>
      )}

      {/* DOCTOR CARDS */}

      {!loading && doctors.length > 0 && (
        <View style={styles.doctorGrid}>
          {doctors.slice(0, 4).map((doctor) => {
            const cardKey = `doctor-${doctor.id}`;

            return (
              <Pressable
                key={doctor.id}
                accessibilityRole='button'
                accessibilityLabel={`View profile of ${
                  doctor.user?.fullName || 'Doctor'
                }`}
                onHoverIn={() => setHoveredCard(cardKey)}
                onHoverOut={() => setHoveredCard(null)}
                onPress={() =>
                  navigation.navigate('DoctorDetail', {
                    doctorId: doctor.id,
                  })
                }
                style={({ pressed }) => [
                  styles.doctorCard,
                  hoveredCard === cardKey && styles.cardHovered,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.doctorTop}>
                  <LinearGradient
                    colors={
                      isDark ? ['#234565', '#1B3858'] : ['#E5F3FF', '#D9EAFF']
                    }
                    style={styles.doctorAvatar}
                  >
                    <Ionicons name='person' size={34} color={colors.primary} />
                  </LinearGradient>

                  <View style={styles.rating}>
                    <Ionicons name='star' size={15} color={colors.gold} />

                    <Text style={styles.ratingText}>{doctor.rating}</Text>
                  </View>
                </View>

                <Text style={styles.doctorName}>
                  {doctor.user?.fullName || 'Doctor'}
                </Text>

                <View style={styles.specialtyBadge}>
                  <Ionicons
                    name='medical-outline'
                    size={15}
                    color={colors.primary}
                  />

                  <Text style={styles.specialty}>{doctor.specialty}</Text>
                </View>

                <View style={styles.doctorMeta}>
                  <View style={styles.metaIcon}>
                    <Ionicons
                      name='business-outline'
                      size={17}
                      color={colors.textMuted}
                    />
                  </View>

                  <Text style={styles.metaText}>{doctor.hospital}</Text>
                </View>

                <View style={styles.doctorMeta}>
                  <View style={styles.metaIcon}>
                    <Ionicons
                      name='briefcase-outline'
                      size={17}
                      color={colors.textMuted}
                    />
                  </View>

                  <Text style={styles.metaText}>
                    {doctor.experience} years experience
                  </Text>
                </View>

                <View style={styles.doctorSpacer} />

                <View style={styles.detailsButton}>
                  <Text style={styles.detailsText}>View profile</Text>

                  <Ionicons
                    name='arrow-forward'
                    size={18}
                    color={colors.primary}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* QUICK ACCESS */}

      <View style={styles.quickSection}>
        <Text style={styles.sectionTitle}>Your healthcare</Text>

        <Text style={styles.sectionSub}>Everything you need in one place</Text>

        <View style={styles.quickGrid}>
          <Pressable
            accessibilityRole='button'
            onPress={() => navigation.navigate('MedicalHistory')}
            style={({ pressed }) => [
              styles.quickCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.quickIcon}>
              <Ionicons
                name='document-text-outline'
                size={24}
                color={colors.primary}
              />
            </View>

            <View style={styles.quickInfo}>
              <Text style={styles.quickTitle}>Medical History</Text>

              <Text style={styles.quickDescription}>
                Access your medical records
              </Text>
            </View>

            <Ionicons name='chevron-forward' size={19} color={colors.primary} />
          </Pressable>

          <Pressable
            accessibilityRole='button'
            onPress={() => navigation.navigate('Profile')}
            style={({ pressed }) => [
              styles.quickCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.quickIcon}>
              <Ionicons
                name='person-circle-outline'
                size={26}
                color={colors.primary}
              />
            </View>

            <View style={styles.quickInfo}>
              <Text style={styles.quickTitle}>My Profile</Text>

              <Text style={styles.quickDescription}>
                Manage your personal information
              </Text>
            </View>

            <Ionicons name='chevron-forward' size={19} color={colors.primary} />
          </Pressable>
        </View>
      </View>

      <View style={styles.footer}>
        <Ionicons name='heart-outline' size={17} color={colors.primary} />

        <Text style={styles.footerText}>
          HealthCare — Your health, our priority.
        </Text>
      </View>
    </PatientLayout>
  );
}

const createStyles = (
  colors: ThemeColors,
  desktop: boolean,
  smallMobile: boolean,
) =>
  StyleSheet.create({
    welcomeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 18,
      gap: 12,
    },

    welcomeInfo: {
      flexGrow: 1,
      flexBasis: 240,
      minWidth: 0,
    },

    welcomeTitle: {
      color: colors.text,
      fontWeight: '800',
      fontSize: desktop ? 24 : 22,
      letterSpacing: -0.5,
    },

    welcomeSubtitle: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 5,
    },

    dateBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 11,
      paddingHorizontal: 13,
      paddingVertical: 10,
      gap: 7,
    },

    dateText: {
      fontSize: 13,
      color: colors.textSecondary,
      fontWeight: '600',
    },

    hero: {
      borderRadius: 23,
      padding: desktop ? 27 : 20,
      minHeight: desktop ? 250 : 260,
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.15)',
    },

    heroCircleOne: {
      position: 'absolute',
      width: 350,
      height: 350,
      borderRadius: 175,
      backgroundColor: 'rgba(255,255,255,0.055)',
      top: -170,
      right: -60,
    },

    heroCircleTwo: {
      position: 'absolute',
      width: 260,
      height: 260,
      borderRadius: 130,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.10)',
      right: -35,
      bottom: -100,
    },

    heroCircleThree: {
      position: 'absolute',
      width: 170,
      height: 170,
      borderRadius: 85,
      backgroundColor: 'rgba(255,255,255,0.035)',
      left: -65,
      bottom: -90,
    },

    heroText: {
      flex: 1,
      minWidth: 0,
      maxWidth: 760,
    },

    heroBadge: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.14)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.22)',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 20,
      gap: 6,
      marginBottom: 12,
    },

    heroBadgeText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.6,
    },

    heroHello: {
      color: '#D9EEFF',
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 8,
    },

    heroTitle: {
      color: '#FFFFFF',
      fontSize: desktop ? 35 : 28,
      lineHeight: desktop ? 41 : 34,
      fontWeight: '800',
      letterSpacing: -0.8,
      maxWidth: 620,
    },

    heroDescription: {
      color: '#E1F0FF',
      fontSize: desktop ? 16 : 14,
      lineHeight: desktop ? 23 : 21,
      marginTop: 10,
      maxWidth: 640,
    },

    heroButton: {
      alignSelf: 'flex-start',
      minHeight: 44,
      borderRadius: 24,
      backgroundColor: '#FFFFFF',
      paddingHorizontal: 17,
      paddingVertical: 9,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 17,
    },

    heroButtonText: {
      color: '#0756B8',
      fontWeight: '800',
      fontSize: 14,
    },

    heroGraphic: {
      flex: 0.45,
      minWidth: 190,
      minHeight: 195,
      alignItems: 'center',
      justifyContent: 'center',
    },

    heroGraphicRing: {
      width: 180,
      height: 180,
      borderRadius: 90,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.30)',
      backgroundColor: 'rgba(255,255,255,0.08)',
      alignItems: 'center',
      justifyContent: 'center',
    },

    heroBigIcon: {
      width: 138,
      height: 138,
      borderRadius: 37,
      backgroundColor: '#F3F9FF',
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ rotate: '-8deg' }],
    },

    floatingHeart: {
      position: 'absolute',
      top: 8,
      right: 6,
      width: 49,
      height: 49,
      borderRadius: 16,
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ rotate: '10deg' }],
    },

    floatingPulse: {
      position: 'absolute',
      left: 2,
      bottom: 22,
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ rotate: '-10deg' }],
    },

    heroCareLabel: {
      position: 'absolute',
      bottom: -3,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 16,
      backgroundColor: 'rgba(9,35,68,0.70)',
      gap: 6,
    },

    heroCareLabelText: {
      fontWeight: '700',
      fontSize: 11,
      color: '#FFFFFF',
    },

    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      marginTop: 18,
    },

    statCard: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: smallMobile ? '100%' : 195,
      minWidth: 0,
      minHeight: 150,
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      boxShadow: '0px 3px 12px rgba(15,35,65,0.05)',
    },

    cardHovered: {
      borderColor: colors.primary,
      backgroundColor: colors.surfaceHover,
      transform: [{ translateY: -2 }],
    },

    statTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 9,
    },

    statIcon: {
      width: 43,
      height: 43,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },

    statArrow: {
      width: 29,
      height: 29,
      borderRadius: 9,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    statValue: {
      color: colors.text,
      fontSize: 26,
      fontWeight: '800',
      letterSpacing: -0.5,
    },

    statLabel: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: '700',
      marginTop: 3,
    },

    statDescription: {
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },

    sectionHeader: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 26,
      marginBottom: 16,
      gap: 12,
    },

    sectionInfo: {
      flexGrow: 1,
      flexBasis: 240,
      minWidth: 0,
    },

    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },

    sectionIndicator: {
      width: 4,
      height: 22,
      borderRadius: 3,
      backgroundColor: colors.primary,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: desktop ? 22 : 20,
      fontWeight: '800',
      letterSpacing: -0.4,
      flexShrink: 1,
    },

    sectionSub: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 4,
    },

    sectionActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },

    refreshButton: {
      width: 44,
      height: 44,
      borderRadius: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },

    disabledButton: {
      opacity: 0.45,
    },

    viewAllButton: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primarySoft,
      borderRadius: 11,
      paddingHorizontal: 13,
      gap: 7,
    },

    viewAll: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '700',
    },

    doctorGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },

    doctorCard: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: smallMobile ? '100%' : 220,
      minWidth: 0,
      minHeight: 255,
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      boxShadow: '0px 3px 12px rgba(15,35,65,0.05)',
    },

    doctorTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
      gap: 8,
    },

    doctorAvatar: {
      width: 58,
      height: 58,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },

    rating: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.goldSoft,
      borderRadius: 11,
      paddingHorizontal: 9,
      paddingVertical: 6,
      gap: 4,
    },

    ratingText: {
      color: colors.goldText,
      fontWeight: '800',
      fontSize: 13,
    },

    doctorName: {
      fontSize: 18,
      lineHeight: 23,
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.2,
    },

    specialtyBadge: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primarySoft,
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 5,
      gap: 5,
      marginTop: 7,
      marginBottom: 10,
    },

    specialty: {
      color: colors.primary,
      fontWeight: '700',
      fontSize: 13,
      flexShrink: 1,
    },

    doctorMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginTop: 7,
    },

    metaIcon: {
      width: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },

    metaText: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 19,
      flex: 1,
    },

    doctorSpacer: {
      flex: 1,
      minHeight: 14,
    },

    detailsButton: {
      minHeight: 44,
      borderRadius: 10,
      paddingHorizontal: 11,
      backgroundColor: colors.primarySoft,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    },

    detailsText: {
      color: colors.primary,
      fontWeight: '700',
      fontSize: 13,
    },

    stateCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      minHeight: 200,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 22,
      marginBottom: 16,
    },

    stateTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '800',
      marginTop: 13,
      textAlign: 'center',
    },

    stateDescription: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 6,
      textAlign: 'center',
    },

    errorIcon: {
      width: 54,
      height: 54,
      backgroundColor: colors.dangerSoft,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
    },

    emptyIcon: {
      width: 54,
      height: 54,
      backgroundColor: colors.primarySoft,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
    },

    retryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 44,
      backgroundColor: '#0756B8',
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 11,
      marginTop: 15,
      gap: 7,
    },

    retryText: {
      fontSize: 14,
      color: '#FFFFFF',
      fontWeight: '700',
    },

    quickSection: {
      marginTop: 27,
    },

    quickGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 14,
      gap: 16,
    },

    quickCard: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 280,
      minWidth: 0,
      minHeight: 90,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,
      padding: 15,
      gap: 11,
    },

    quickIcon: {
      width: 46,
      height: 46,
      borderRadius: 13,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    quickInfo: {
      flex: 1,
      minWidth: 0,
    },

    quickTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '800',
    },

    quickDescription: {
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },

    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 25,
      paddingTop: 18,
      paddingBottom: 8,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 6,
    },

    footerText: {
      color: colors.textMuted,
      fontSize: 12,
      textAlign: 'center',
      flexShrink: 1,
    },

    pressed: {
      opacity: 0.8,
    },
  });
