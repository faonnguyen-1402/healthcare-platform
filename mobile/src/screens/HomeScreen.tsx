import React, { useEffect, useState } from 'react';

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

export default function HomeScreen({ navigation }: any) {
  const { width } = useWindowDimensions();

  const desktop = width >= 900;

  const [user, setUser] = useState<StoredUser | null>(null);

  const [doctors, setDoctors] = useState<Doctor[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const currentUser = await getUser();

        setUser(currentUser);

        const response = await API.get('/doctors');

        setDoctors(response.data);
      } catch (error) {
        console.log('HOME ERROR:', error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <PatientLayout
      navigation={navigation}
      title='Overview'
      subtitle='Your personal healthcare dashboard'
      showBack={false}
    >
      <LinearGradient
        colors={['#0087E8', '#005FBF']}
        start={{
          x: 0,
          y: 0,
        }}
        end={{
          x: 1,
          y: 1,
        }}
        style={styles.hero}
      >
        <View style={styles.heroText}>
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
            style={styles.heroButton}
            onPress={() => navigation.navigate('Doctors')}
          >
            <Ionicons name='search-outline' size={19} color='#0087E8' />

            <Text style={styles.heroButtonText}>Find a Doctor</Text>
          </Pressable>
        </View>

        {desktop && (
          <View style={styles.heroGraphic}>
            <View style={styles.heroBigIcon}>
              <Ionicons name='medkit' size={75} color='#0087E8' />
            </View>
          </View>
        )}
      </LinearGradient>

      <View style={styles.statsGrid}>
        <Pressable
          style={styles.statCard}
          onPress={() => navigation.navigate('Doctors')}
        >
          <View
            style={[
              styles.statIcon,
              {
                backgroundColor: '#EAF6FF',
              },
            ]}
          >
            <Ionicons name='people-outline' size={25} color='#0087E8' />
          </View>

          <Text style={styles.statValue}>{doctors.length}</Text>

          <Text style={styles.statLabel}>Available Doctors</Text>
        </Pressable>

        <Pressable
          style={styles.statCard}
          onPress={() => navigation.navigate('Appointments')}
        >
          <View
            style={[
              styles.statIcon,
              {
                backgroundColor: '#FFF6DF',
              },
            ]}
          >
            <Ionicons name='calendar-outline' size={25} color='#D89B12' />
          </View>

          <Text style={styles.statValue}>View</Text>

          <Text style={styles.statLabel}>My Appointments</Text>
        </Pressable>

        <Pressable
          style={styles.statCard}
          onPress={() => navigation.navigate('Notifications')}
        >
          <View
            style={[
              styles.statIcon,
              {
                backgroundColor: '#EDF9F3',
              },
            ]}
          >
            <Ionicons name='notifications-outline' size={25} color='#18A66A' />
          </View>

          <Text style={styles.statValue}>Check</Text>

          <Text style={styles.statLabel}>Notifications</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Recommended Doctors</Text>

          <Text style={styles.sectionSub}>
            Highly rated healthcare professionals
          </Text>
        </View>

        <Pressable onPress={() => navigation.navigate('Doctors')}>
          <Text style={styles.viewAll}>View all</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator size='large' color='#0087E8' />
      ) : (
        <View style={styles.doctorGrid}>
          {doctors.slice(0, 4).map((doctor) => (
            <Pressable
              key={doctor.id}
              style={styles.doctorCard}
              onPress={() =>
                navigation.navigate('DoctorDetail', {
                  doctorId: doctor.id,
                })
              }
            >
              <View style={styles.doctorTop}>
                <View style={styles.doctorAvatar}>
                  <Ionicons name='person' size={35} color='#0087E8' />
                </View>

                <View style={styles.rating}>
                  <Ionicons name='star' size={14} color='#F5B700' />

                  <Text style={styles.ratingText}>{doctor.rating}</Text>
                </View>
              </View>

              <Text style={styles.doctorName}>
                {doctor.user?.fullName || 'Doctor'}
              </Text>

              <Text style={styles.specialty}>{doctor.specialty}</Text>

              <View style={styles.doctorMeta}>
                <Ionicons name='business-outline' size={14} color='#8B97A2' />

                <Text style={styles.metaText}>{doctor.hospital}</Text>
              </View>

              <View style={styles.doctorMeta}>
                <Ionicons name='briefcase-outline' size={14} color='#8B97A2' />

                <Text style={styles.metaText}>
                  {doctor.experience} years experience
                </Text>
              </View>

              <View style={styles.detailsButton}>
                <Text style={styles.detailsText}>View profile</Text>

                <Ionicons name='arrow-forward' size={16} color='#0087E8' />
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </PatientLayout>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 28,

    padding: 31,

    minHeight: 280,

    flexDirection: 'row',

    alignItems: 'center',

    overflow: 'hidden',

    shadowColor: '#0066CC',

    shadowOpacity: 0.15,

    shadowRadius: 18,

    shadowOffset: {
      width: 0,
      height: 8,
    },
  },

  heroText: {
    flex: 1,

    maxWidth: 610,
  },

  heroHello: {
    color: '#D9EEFF',

    fontSize: 14,

    fontWeight: '700',

    marginBottom: 11,
  },

  heroTitle: {
    color: '#fff',

    fontSize: 34,

    lineHeight: 42,

    fontWeight: '800',

    maxWidth: 500,
  },

  heroDescription: {
    color: '#DCEFFF',

    lineHeight: 22,

    fontSize: 14,

    marginTop: 12,

    maxWidth: 500,
  },

  heroButton: {
    alignSelf: 'flex-start',

    height: 49,

    borderRadius: 25,

    backgroundColor: '#fff',

    paddingHorizontal: 20,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 7,

    marginTop: 23,
  },

  heroButtonText: {
    color: '#0087E8',

    fontWeight: '800',

    fontSize: 13,
  },

  heroGraphic: {
    flex: 0.55,

    alignItems: 'center',
    justifyContent: 'center',
  },

  heroBigIcon: {
    width: 165,
    height: 165,

    borderRadius: 50,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',
    justifyContent: 'center',

    transform: [
      {
        rotate: '-5deg',
      },
    ],
  },

  statsGrid: {
    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: 15,

    marginTop: 23,
  },

  statCard: {
    flexGrow: 1,

    flexBasis: 220,

    minHeight: 135,

    backgroundColor: '#fff',

    borderRadius: 22,

    padding: 20,

    shadowColor: '#152538',

    shadowOpacity: 0.05,

    shadowRadius: 10,

    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  statIcon: {
    width: 47,
    height: 47,

    borderRadius: 15,

    alignItems: 'center',
    justifyContent: 'center',

    marginBottom: 13,
  },

  statValue: {
    color: '#1C2732',

    fontSize: 22,

    fontWeight: '800',
  },

  statLabel: {
    color: '#85919D',

    fontSize: 12,

    marginTop: 4,
  },

  sectionHeader: {
    flexDirection: 'row',

    alignItems: 'flex-end',

    justifyContent: 'space-between',

    marginTop: 34,

    marginBottom: 18,
  },

  sectionTitle: {
    color: '#1B2631',

    fontSize: 21,

    fontWeight: '800',
  },

  sectionSub: {
    color: '#8B97A2',

    fontSize: 12,

    marginTop: 4,
  },

  viewAll: {
    color: '#0087E8',

    fontSize: 12,

    fontWeight: '800',
  },

  doctorGrid: {
    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: 15,
  },

  doctorCard: {
    flexGrow: 1,

    flexBasis: 240,

    maxWidth: 340,

    minHeight: 265,

    backgroundColor: '#FFFFFF',

    borderRadius: 23,

    padding: 20,

    shadowColor: '#16283A',

    shadowOpacity: 0.06,

    shadowRadius: 12,

    shadowOffset: {
      width: 0,
      height: 5,
    },
  },

  doctorTop: {
    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    marginBottom: 17,
  },

  doctorAvatar: {
    width: 61,
    height: 61,

    borderRadius: 20,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',
    justifyContent: 'center',
  },

  rating: {
    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: '#FFF8E4',

    borderRadius: 13,

    paddingHorizontal: 9,

    paddingVertical: 6,

    gap: 4,
  },

  ratingText: {
    color: '#815F00',

    fontWeight: '800',

    fontSize: 11,
  },

  doctorName: {
    fontSize: 17,

    fontWeight: '800',

    color: '#202B35',
  },

  specialty: {
    color: '#0087E8',

    fontWeight: '700',

    fontSize: 13,

    marginTop: 4,

    marginBottom: 14,
  },

  doctorMeta: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 6,

    marginTop: 7,
  },

  metaText: {
    color: '#7F8C98',

    fontSize: 11,

    flex: 1,
  },

  detailsButton: {
    marginTop: 18,

    paddingTop: 14,

    borderTopWidth: 1,

    borderTopColor: '#EEF1F3',

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',
  },

  detailsText: {
    color: '#0087E8',

    fontWeight: '800',

    fontSize: 12,
  },
});
