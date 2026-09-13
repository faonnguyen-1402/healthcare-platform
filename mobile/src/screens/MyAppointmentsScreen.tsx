import React, { useEffect, useState } from 'react';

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

export default function MyAppointmentsScreen({ navigation }: any) {
  const [appointments, setAppointments] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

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

  const getStatusStyle = (status: string) => {
    if (status === 'CONFIRMED') {
      return {
        backgroundColor: '#E9F8F1',

        color: '#169764',
      };
    }

    if (status === 'CANCELLED') {
      return {
        backgroundColor: '#FFF0F0',

        color: '#D94C4C',
      };
    }

    if (status === 'COMPLETED') {
      return {
        backgroundColor: '#EDF3FF',

        color: '#506FC7',
      };
    }

    return {
      backgroundColor: '#FFF8E3',

      color: '#B98300',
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
          <ActivityIndicator size='large' color='#0087E8' />
        </View>
      ) : appointments.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name='calendar-outline' size={42} color='#0087E8' />
          </View>

          <Text style={styles.emptyTitle}>No appointments yet</Text>

          <Text style={styles.emptyText}>
            Find a doctor and book your first healthcare appointment.
          </Text>

          <Pressable
            style={styles.bookButton}
            onPress={() => navigation.navigate('Doctors')}
          >
            <Text style={styles.bookText}>Find Doctor</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.grid}>
          {appointments.map((item) => {
            const status = getStatusStyle(item.status);

            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.doctorAvatar}>
                    <Ionicons name='person' size={29} color='#0087E8' />
                  </View>

                  <View
                    style={{
                      flex: 1,
                    }}
                  >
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

                <View style={styles.infoRow}>
                  <Ionicons name='calendar-outline' size={17} color='#0087E8' />

                  <Text style={styles.infoText}>
                    {item.schedule?.date || 'No date'}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name='time-outline' size={17} color='#0087E8' />

                  <Text style={styles.infoText}>
                    {item.schedule?.time || 'No time'}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons
                    name='document-text-outline'
                    size={17}
                    color='#0087E8'
                  />

                  <Text style={styles.infoText}>
                    {item.reason || 'No reason'}
                  </Text>
                </View>

                {item.status === 'PENDING' && (
                  <Pressable
                    style={styles.cancelButton}
                    onPress={() => cancelAppointment(item.id)}
                  >
                    <Text style={styles.cancelText}>Cancel Appointment</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      )}
    </PatientLayout>
  );
}

const styles = StyleSheet.create({
  center: {
    minHeight: 350,

    justifyContent: 'center',

    alignItems: 'center',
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

    backgroundColor: '#FFFFFF',

    borderRadius: 23,

    padding: 20,

    shadowColor: '#182A3D',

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
  },

  doctorAvatar: {
    width: 50,
    height: 50,

    borderRadius: 16,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 12,
  },

  doctorName: {
    color: '#1E2A35',

    fontSize: 15,

    fontWeight: '800',
  },

  specialty: {
    color: '#0087E8',

    fontSize: 12,

    marginTop: 3,

    fontWeight: '700',
  },

  status: {
    borderRadius: 12,

    paddingHorizontal: 9,

    paddingVertical: 6,
  },

  statusText: {
    fontSize: 10,

    fontWeight: '800',
  },

  divider: {
    height: 1,

    backgroundColor: '#EEF1F3',

    marginVertical: 16,
  },

  infoRow: {
    flexDirection: 'row',

    alignItems: 'center',

    marginTop: 9,

    gap: 8,
  },

  infoText: {
    color: '#71808C',

    fontSize: 12,

    flex: 1,
  },

  cancelButton: {
    height: 43,

    marginTop: 18,

    borderRadius: 14,

    borderWidth: 1,

    borderColor: '#F0B9B9',

    backgroundColor: '#FFF7F7',

    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelText: {
    color: '#D94C4C',

    fontSize: 12,

    fontWeight: '800',
  },

  empty: {
    minHeight: 420,

    backgroundColor: '#FFFFFF',

    borderRadius: 26,

    alignItems: 'center',
    justifyContent: 'center',

    padding: 30,
  },

  emptyIcon: {
    width: 90,
    height: 90,

    borderRadius: 30,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    color: '#26333E',

    fontSize: 19,

    fontWeight: '800',

    marginTop: 20,
  },

  emptyText: {
    color: '#85919C',

    fontSize: 13,

    textAlign: 'center',

    lineHeight: 20,

    marginTop: 8,

    maxWidth: 330,
  },

  bookButton: {
    height: 46,

    backgroundColor: '#0087E8',

    borderRadius: 23,

    paddingHorizontal: 24,

    alignItems: 'center',
    justifyContent: 'center',

    marginTop: 20,
  },

  bookText: {
    color: '#fff',

    fontWeight: '800',

    fontSize: 12,
  },
});
