import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import API from '../services/api';
import { Doctor } from '../types/doctor';

import PatientLayout from '../components/PatientLayout';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

export default function DoctorDetailScreen({ route, navigation }: any) {
  const { colors } = useAppTheme();

  const styles = React.useMemo(() => createStyles(colors), [colors]);

  const doctorId = route?.params?.doctorId;

  const [doctor, setDoctor] = useState<Doctor | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const loadDoctor = async () => {
    try {
      setLoading(true);
      setError('');

      if (!doctorId) {
        setError('Không tìm thấy mã bác sĩ.');
        return;
      }

      const response = await API.get(`/doctors/${doctorId}`);

      setDoctor(response.data);
    } catch (error: any) {
      console.log(
        'LOAD DOCTOR DETAIL ERROR:',
        error?.response?.data || error.message,
      );

      setError('Không thể tải thông tin bác sĩ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctor();
  }, [doctorId]);

  return (
    <PatientLayout
      navigation={navigation}
      title='Doctor Information'
      scrollContent={false}
    >
      <View style={styles.screen}>
        {/* LOADING */}

        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size='large' color={colors.primary} />

            <Text style={styles.loadingText}>Loading doctor...</Text>
          </View>
        )}

        {/* ERROR */}

        {!loading && error !== '' && (
          <View style={styles.center}>
            <View style={styles.errorIcon}>
              <Ionicons
                name='alert-circle-outline'
                size={45}
                color={colors.primary}
              />
            </View>

            <Text style={styles.errorTitle}>Doctor not found</Text>

            <Text style={styles.errorText}>{error}</Text>

            <Pressable style={styles.retryButton} onPress={loadDoctor}>
              <Ionicons name='refresh-outline' size={18} color='#FFFFFF' />

              <Text style={styles.retryText}>Try again</Text>
            </Pressable>

            <Pressable
              style={styles.homeButton}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.homeButtonText}>Back to Home</Text>
            </Pressable>
          </View>
        )}

        {/* DOCTOR DATA */}

        {!loading && error === '' && doctor && (
          <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <View style={styles.profileSection}>
              <View style={styles.avatar}>
                <Ionicons name='person' size={54} color={colors.primary} />
              </View>

              <Text style={styles.doctorName}>
                {doctor.user?.fullName || `Doctor #${doctor.id}`}
              </Text>

              <Text style={styles.specialty}>{doctor.specialty}</Text>

              <View style={styles.locationRow}>
                <Ionicons
                  name='location-outline'
                  size={16}
                  color={colors.textMuted}
                />

                <Text style={styles.locationText}>{doctor.hospital}</Text>
              </View>
            </View>

            {/* STATISTICS */}

            <View style={styles.statsContainer}>
              <View style={styles.statBox}>
                <View style={styles.statIcon}>
                  <Ionicons
                    name='briefcase-outline'
                    size={22}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.statValue}>{doctor.experience}</Text>

                <Text style={styles.statLabel}>Years</Text>
              </View>

              <View style={styles.statBox}>
                <View style={styles.statIcon}>
                  <Ionicons
                    name='star-outline'
                    size={22}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.statValue}>{doctor.rating}</Text>

                <Text style={styles.statLabel}>Rating</Text>
              </View>

              <View style={styles.statBox}>
                <View style={styles.statIcon}>
                  <Ionicons
                    name='people-outline'
                    size={22}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.statValue}>100+</Text>

                <Text style={styles.statLabel}>Patients</Text>
              </View>
            </View>

            {/* HOSPITAL */}

            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Ionicons
                  name='business-outline'
                  size={21}
                  color={colors.primary}
                />

                <Text style={styles.sectionTitle}>Hospital</Text>
              </View>

              <Text style={styles.sectionText}>{doctor.hospital}</Text>
            </View>

            {/* ABOUT DOCTOR */}

            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Ionicons
                  name='person-outline'
                  size={21}
                  color={colors.primary}
                />

                <Text style={styles.sectionTitle}>About Doctor</Text>
              </View>

              <Text style={styles.sectionText}>
                {doctor.description ||
                  'Bác sĩ có nhiều kinh nghiệm trong chuyên khoa và luôn tận tâm chăm sóc người bệnh.'}
              </Text>
            </View>

            {/* SERVICES */}

            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <Ionicons
                  name='checkmark-circle-outline'
                  size={21}
                  color={colors.primary}
                />

                <Text style={styles.sectionTitle}>Services</Text>
              </View>

              <View style={styles.serviceItem}>
                <Ionicons
                  name='checkmark-circle'
                  size={18}
                  color={colors.success}
                />

                <Text style={styles.serviceText}>Medical consultation</Text>
              </View>

              <View style={styles.serviceItem}>
                <Ionicons
                  name='checkmark-circle'
                  size={18}
                  color={colors.success}
                />

                <Text style={styles.serviceText}>Health examination</Text>
              </View>

              <View style={styles.serviceItem}>
                <Ionicons
                  name='checkmark-circle'
                  size={18}
                  color={colors.success}
                />

                <Text style={styles.serviceText}>Follow-up consultation</Text>
              </View>
            </View>

            {/* BOOK APPOINTMENT */}

            <Pressable
              onPress={() =>
                navigation.navigate('Booking', {
                  doctor,
                })
              }
            >
              <LinearGradient
                colors={['#0875D1', '#0756B8']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.bookButton}
              >
                <Ionicons name='calendar-outline' size={20} color='#FFFFFF' />

                <Text style={styles.bookButtonText}>BOOK APPOINTMENT</Text>
              </LinearGradient>
            </Pressable>
          </ScrollView>
        )}
      </View>
    </PatientLayout>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: 'transparent',
    },

    container: {
      flex: 1,
      backgroundColor: 'transparent',
    },

    content: {
      paddingHorizontal: 0,
      paddingTop: 0,
      paddingBottom: 45,
    },

    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 25,
    },

    loadingText: {
      marginTop: 12,
      color: colors.textMuted,
    },

    errorIcon: {
      width: 86,
      height: 86,
      borderRadius: 43,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    errorTitle: {
      marginTop: 18,
      fontSize: 21,
      fontWeight: '800',
      color: colors.text,
    },

    errorText: {
      marginTop: 7,
      color: colors.textMuted,
      textAlign: 'center',
    },

    retryButton: {
      marginTop: 22,
      height: 46,
      paddingHorizontal: 25,
      borderRadius: 23,
      backgroundColor: '#0756B8',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
    },

    retryText: {
      color: '#FFFFFF',
      fontWeight: '800',
    },

    homeButton: {
      marginTop: 12,
      padding: 10,
    },

    homeButtonText: {
      color: colors.primary,
      fontWeight: '700',
    },

    profileSection: {
      alignItems: 'center',
    },

    avatar: {
      width: 104,
      height: 104,
      borderRadius: 30,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colors.shadow,
      shadowOpacity: 0.12,
      shadowRadius: 14,
      shadowOffset: {
        width: 0,
        height: 5,
      },
    },

    doctorName: {
      fontSize: 26,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
      marginTop: 19,
    },

    specialty: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '700',
      marginTop: 6,
    },

    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 9,
      gap: 4,
    },

    locationText: {
      color: colors.textMuted,
      fontSize: 13,
    },

    statsContainer: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 20,
      marginBottom: 20,
    },

    statBox: {
      borderWidth: 1,
      borderColor: colors.border,
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 18,
      paddingVertical: 17,
      alignItems: 'center',
      shadowColor: colors.shadow,
      shadowOpacity: 0.04,
      shadowRadius: 8,
      shadowOffset: {
        width: 0,
        height: 3,
      },
    },

    statIcon: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    statValue: {
      marginTop: 8,
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
    },

    statLabel: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },

    section: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 18,
      marginBottom: 14,
      shadowColor: colors.shadow,
      shadowOpacity: 0.04,
      shadowRadius: 8,
      shadowOffset: {
        width: 0,
        height: 3,
      },
    },

    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 11,
    },

    sectionTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
    },

    sectionText: {
      color: colors.textSecondary,
      lineHeight: 22,
      fontSize: 14,
    },

    serviceItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      gap: 8,
    },

    serviceText: {
      color: colors.textSecondary,
      fontSize: 14,
    },

    bookButton: {
      height: 54,
      borderRadius: 28,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      marginTop: 8,
      shadowColor: colors.shadow,
      shadowOpacity: 0.2,
      shadowRadius: 9,
      shadowOffset: {
        width: 0,
        height: 4,
      },
    },

    bookButtonText: {
      color: '#FFFFFF',
      fontWeight: '800',
      fontSize: 15,
    },
  });
