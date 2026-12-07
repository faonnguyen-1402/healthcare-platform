import React, { useEffect, useMemo, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import API from '../services/api';
import { getUser } from '../storage/authStorage';

import PatientLayout from '../components/PatientLayout';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

export default function MyAppointmentsScreen({ navigation }: any) {
  const { colors } = useAppTheme();

  const styles = useMemo(() => createStyles(colors), [colors]);

  const [appointments, setAppointments] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  // LOAD APPOINTMENTS

  const loadAppointments = async () => {
    try {
      setLoading(true);

      const user = await getUser();

      if (!user) {
        return;
      }

      const response = await API.get(`/appointments/patient?id=${user.id}`);

      setAppointments(response.data);
    } catch (error) {
      console.log('APPOINTMENT ERROR:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // CANCEL APPOINTMENT

  const cancelAppointment = async (appointmentId: number) => {
    try {
      await API.put(`/appointments/${appointmentId}/status`, {
        status: 'CANCELLED',
      });

      Alert.alert('Success', 'Appointment cancelled.');

      loadAppointments();
    } catch (error) {
      Alert.alert('Error', 'Unable to cancel appointment.');
    }
  };

  // APPOINTMENT STATUS COLORS

  const getStatusStyle = (status: string) => {
    if (status === 'CONFIRMED') {
      return {
        backgroundColor: colors.successSoft,
        color: colors.success,
      };
    }

    if (status === 'CANCELLED') {
      return {
        backgroundColor: colors.dangerSoft,
        color: colors.danger,
      };
    }

    if (status === 'COMPLETED') {
      return {
        backgroundColor: colors.primarySoft,
        color: colors.primary,
      };
    }

    return {
      backgroundColor: colors.warningSoft,
      color: colors.warning,
    };
  };

  return (
    <PatientLayout
      navigation={navigation}
      title='My Appointments'
      subtitle='Manage your healthcare bookings'
    >
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size='large' color={colors.primary} />
        </View>
      ) : appointments.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name='calendar-outline'
              size={42}
              color={colors.primary}
            />
          </View>

          <Text style={styles.emptyTitle}>No appointments yet</Text>

          <Text style={styles.emptyText}>
            Find a doctor and book your first healthcare appointment.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.bookButton,
              pressed && styles.pressed,
            ]}
            onPress={() => navigation.navigate('Doctors')}
          >
            <Ionicons name='search-outline' size={19} color='#FFFFFF' />

            <Text style={styles.bookText}>Find Doctor</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* PAGE SUMMARY */}

          <View style={styles.overviewHeader}>
            <View style={styles.overviewInfo}>
              <Text style={styles.overviewTitle}>Your appointments</Text>

              <Text style={styles.overviewSubtitle}>
                View and manage your scheduled visits.
              </Text>
            </View>

            <Pressable
              accessibilityLabel='Refresh appointments'
              accessibilityRole='button'
              onPress={loadAppointments}
              style={({ pressed }) => [
                styles.refreshButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name='refresh-outline'
                size={21}
                color={colors.primary}
              />

              <Text style={styles.refreshText}>Refresh</Text>
            </Pressable>
          </View>

          {/* STATISTICS */}

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: colors.primarySoft,
                  },
                ]}
              >
                <Ionicons
                  name='calendar-outline'
                  size={23}
                  color={colors.primary}
                />
              </View>

              <View style={styles.statInfo}>
                <Text style={styles.statValue}>{appointments.length}</Text>

                <Text style={styles.statLabel}>Total</Text>
              </View>
            </View>

            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: colors.warningSoft,
                  },
                ]}
              >
                <Ionicons
                  name='time-outline'
                  size={23}
                  color={colors.warning}
                />
              </View>

              <View style={styles.statInfo}>
                <Text style={styles.statValue}>
                  {
                    appointments.filter((item) => item.status === 'PENDING')
                      .length
                  }
                </Text>

                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </View>

            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: colors.successSoft,
                  },
                ]}
              >
                <Ionicons
                  name='checkmark-circle-outline'
                  size={23}
                  color={colors.success}
                />
              </View>

              <View style={styles.statInfo}>
                <Text style={styles.statValue}>
                  {
                    appointments.filter((item) => item.status === 'CONFIRMED')
                      .length
                  }
                </Text>

                <Text style={styles.statLabel}>Confirmed</Text>
              </View>
            </View>

            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: colors.dangerSoft,
                  },
                ]}
              >
                <Ionicons
                  name='close-circle-outline'
                  size={23}
                  color={colors.danger}
                />
              </View>

              <View style={styles.statInfo}>
                <Text style={styles.statValue}>
                  {
                    appointments.filter((item) => item.status === 'CANCELLED')
                      .length
                  }
                </Text>

                <Text style={styles.statLabel}>Cancelled</Text>
              </View>
            </View>
          </View>

          {/* APPOINTMENTS LIST */}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Appointment list</Text>

            <Text style={styles.sectionCount}>
              {appointments.length} appointments
            </Text>
          </View>

          <View style={styles.grid}>
            {appointments.map((item) => {
              const status = getStatusStyle(item.status);

              return (
                <View key={item.id} style={styles.card}>
                  {/* DOCTOR INFORMATION */}

                  <View style={styles.cardTop}>
                    <View style={styles.doctorAvatar}>
                      <Ionicons
                        name='person'
                        size={29}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.doctorInfo}>
                      <Text style={styles.doctorName}>
                        {item.doctor?.user?.fullName || 'Doctor'}
                      </Text>

                      <Text style={styles.specialty}>
                        {item.doctor?.specialty}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.status,
                        {
                          backgroundColor: status.backgroundColor,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: status.color,
                          },
                        ]}
                      >
                        {item.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.divider} />

                  {/* APPOINTMENT DATE */}

                  <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                      <Ionicons
                        name='calendar-outline'
                        size={18}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Appointment date</Text>

                      <Text style={styles.infoText}>
                        {item.schedule?.date ||
                          item.appointmentDate ||
                          'No date'}
                      </Text>
                    </View>
                  </View>

                  {/* APPOINTMENT TIME */}

                  <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                      <Ionicons
                        name='time-outline'
                        size={18}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Appointment time</Text>

                      <Text style={styles.infoText}>
                        {item.schedule?.time ||
                          item.appointmentTime ||
                          'No time'}
                      </Text>
                    </View>
                  </View>

                  {/* REASON */}

                  <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                      <Ionicons
                        name='document-text-outline'
                        size={18}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Reason for visit</Text>

                      <Text style={styles.infoText}>
                        {item.reason || 'No reason'}
                      </Text>
                    </View>
                  </View>

                  {/* CANCEL APPOINTMENT */}

                  {item.status === 'PENDING' && (
                    <Pressable
                      style={({ pressed }) => [
                        styles.cancelButton,
                        pressed && styles.pressed,
                      ]}
                      onPress={() => cancelAppointment(item.id)}
                    >
                      <Ionicons
                        name='close-circle-outline'
                        size={19}
                        color={colors.danger}
                      />

                      <Text style={styles.cancelText}>Cancel Appointment</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        </>
      )}
    </PatientLayout>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    center: {
      minHeight: 350,
      justifyContent: 'center',
      alignItems: 'center',
    },

    overviewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      marginBottom: 20,
      gap: 12,
    },

    overviewInfo: {
      flexGrow: 1,
      flexBasis: 220,
      minWidth: 0,
    },

    overviewTitle: {
      fontSize: 23,
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.4,
    },

    overviewSubtitle: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 5,
    },

    refreshButton: {
      minHeight: 43,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },

    refreshText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
    },

    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 14,
      marginBottom: 26,
    },

    statCard: {
      flexGrow: 1,
      flexBasis: 190,
      minHeight: 90,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,
      padding: 15,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 13,
    },

    statIcon: {
      width: 46,
      height: 46,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },

    statInfo: {
      flex: 1,
    },

    statValue: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
    },

    statLabel: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '600',
      marginTop: 3,
    },

    sectionHeader: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 15,
      gap: 10,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
    },

    sectionCount: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
    },

    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },

    card: {
      flexGrow: 1,
      flexBasis: 330,
      maxWidth: 520,
      minWidth: 0,
      backgroundColor: colors.surface,
      borderRadius: 19,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
      shadowColor: colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: {
        width: 0,
        height: 5,
      },
    },

    cardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 10,
    },

    doctorAvatar: {
      width: 50,
      height: 50,
      borderRadius: 16,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    doctorInfo: {
      flex: 1,
      minWidth: 0,
    },

    doctorName: {
      color: colors.text,
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '800',
    },

    specialty: {
      color: colors.primary,
      fontSize: 13,
      marginTop: 3,
      fontWeight: '700',
    },

    status: {
      borderRadius: 10,
      paddingHorizontal: 9,
      paddingVertical: 7,
    },

    statusText: {
      fontSize: 11,
      fontWeight: '800',
    },

    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 15,
    },

    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 13,
      gap: 10,
    },

    infoIcon: {
      width: 35,
      height: 35,
      borderRadius: 11,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    infoContent: {
      flex: 1,
      minWidth: 0,
    },

    infoLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '600',
      marginBottom: 3,
    },

    infoText: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      fontWeight: '600',
    },

    cancelButton: {
      minHeight: 43,
      marginTop: 8,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.danger,
      backgroundColor: colors.dangerSoft,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingHorizontal: 12,
    },

    cancelText: {
      color: colors.danger,
      fontSize: 13,
      fontWeight: '700',
    },

    empty: {
      minHeight: 350,
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 25,
    },

    emptyIcon: {
      width: 75,
      height: 75,
      borderRadius: 24,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    emptyTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
      marginTop: 18,
    },

    emptyText: {
      color: colors.textMuted,
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 21,
      marginTop: 8,
      maxWidth: 330,
    },

    bookButton: {
      minHeight: 44,
      backgroundColor: '#0756B8',
      borderRadius: 13,
      paddingHorizontal: 22,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 20,
      gap: 8,
    },

    bookText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: 14,
    },

    pressed: {
      opacity: 0.75,
    },
  });
