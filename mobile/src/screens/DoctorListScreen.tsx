import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import API from '../services/api';
import { Doctor } from '../types/doctor';

import AppHeader from '../components/AppHeader';

export default function DoctorListScreen({ navigation }: any) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctors = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/doctors');

      setDoctors(response.data);
    } catch (error: any) {
      console.log('LOAD DOCTOR ERROR:', error?.response?.data || error.message);

      setError('Không thể tải danh sách bác sĩ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = keyword.toLowerCase();

    return (
      doctor.user?.fullName?.toLowerCase().includes(searchText) ||
      doctor.specialty.toLowerCase().includes(searchText) ||
      doctor.hospital.toLowerCase().includes(searchText)
    );
  });

  return (
    <View style={styles.screen}>
      <AppHeader
        title='Find Doctors'
        navigation={navigation}
        fallbackRoute='Home'
      />

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size='large' color='#0087E8' />

          <Text style={styles.loadingText}>Loading doctors...</Text>
        </View>
      )}

      {!loading && error !== '' && (
        <View style={styles.center}>
          <View style={styles.errorIcon}>
            <Ionicons name='alert-circle-outline' size={42} color='#0087E8' />
          </View>

          <Text style={styles.errorTitle}>Unable to load doctors</Text>

          <Text style={styles.errorText}>{error}</Text>

          <Pressable style={styles.retryButton} onPress={loadDoctors}>
            <Ionicons name='refresh-outline' size={18} color='#fff' />

            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {!loading && error === '' && (
        <View style={styles.container}>
          <Text style={styles.title}>Find the right doctor</Text>

          <Text style={styles.subtitle}>
            Search by doctor name, specialty or hospital.
          </Text>

          <View style={styles.searchBox}>
            <Ionicons name='search-outline' size={21} color='#777' />

            <TextInput
              value={keyword}
              onChangeText={setKeyword}
              placeholder='Search doctor...'
              placeholderTextColor='#999'
              style={styles.searchInput}
            />

            {keyword.length > 0 && (
              <Pressable onPress={() => setKeyword('')}>
                <Ionicons name='close-circle' size={20} color='#B0B0B0' />
              </Pressable>
            )}
          </View>

          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>Doctors</Text>

            <Text style={styles.resultCount}>
              {filteredDoctors.length} found
            </Text>
          </View>

          <FlatList
            data={filteredDoctors}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <Ionicons name='search-outline' size={40} color='#0087E8' />
                </View>

                <Text style={styles.emptyTitle}>No doctors found</Text>

                <Text style={styles.emptyText}>
                  Try another doctor name, specialty or hospital.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <Pressable
                style={styles.doctorCard}
                onPress={() =>
                  navigation.navigate('DoctorDetail', {
                    doctorId: item.id,
                  })
                }
              >
                <View style={styles.avatar}>
                  <Ionicons name='person' size={37} color='#0087E8' />
                </View>

                <View style={styles.doctorInfo}>
                  <Text style={styles.doctorName}>
                    {item.user?.fullName || `Doctor #${item.id}`}
                  </Text>

                  <Text style={styles.specialty}>{item.specialty}</Text>

                  <View style={styles.infoRow}>
                    <Ionicons name='business-outline' size={14} color='#777' />

                    <Text style={styles.infoText}>{item.hospital}</Text>
                  </View>

                  <View style={styles.bottomInfo}>
                    <View style={styles.infoRow}>
                      <Ionicons
                        name='briefcase-outline'
                        size={14}
                        color='#777'
                      />

                      <Text style={styles.infoText}>
                        {item.experience} years
                      </Text>
                    </View>

                    <View style={styles.rating}>
                      <Ionicons name='star' size={14} color='#F4B400' />

                      <Text style={styles.ratingText}>{item.rating}</Text>
                    </View>
                  </View>
                </View>

                <Ionicons name='chevron-forward' size={21} color='#A9A9A9' />
              </Pressable>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFDF8',
  },

  container: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  loadingText: {
    marginTop: 12,
    color: '#777',
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#222',
  },

  subtitle: {
    color: '#777',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
    marginBottom: 20,
  },

  searchBox: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: '#fff',

    borderWidth: 1,
    borderColor: '#E7DDD3',
    borderRadius: 17,

    paddingHorizontal: 15,
    marginBottom: 24,

    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    height: '100%',
    fontSize: 14,
    color: '#333',
  },

  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    marginBottom: 13,
  },

  resultTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#222',
  },

  resultCount: {
    color: '#0087E8',
    fontWeight: '700',
    fontSize: 13,
  },

  listContent: {
    paddingBottom: 35,
  },

  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: '#fff',

    borderRadius: 21,

    padding: 16,
    marginBottom: 14,

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  avatar: {
    width: 66,
    height: 66,
    borderRadius: 33,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 14,
  },

  doctorInfo: {
    flex: 1,
  },

  doctorName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#222',
  },

  specialty: {
    color: '#0087E8',

    fontSize: 14,
    fontWeight: '700',

    marginTop: 4,
    marginBottom: 7,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  infoText: {
    color: '#777',
    fontSize: 12,
  },

  bottomInfo: {
    flexDirection: 'row',
    alignItems: 'center',

    marginTop: 7,
    gap: 14,
  },

  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  ratingText: {
    color: '#555',
    fontSize: 12,
    fontWeight: '700',
  },

  emptyContainer: {
    alignItems: 'center',

    paddingVertical: 70,
    paddingHorizontal: 20,
  },

  emptyIcon: {
    width: 78,
    height: 78,

    borderRadius: 39,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',

    color: '#333',

    marginTop: 18,
  },

  emptyText: {
    color: '#888',

    textAlign: 'center',

    lineHeight: 20,

    marginTop: 7,
  },

  errorIcon: {
    width: 82,
    height: 82,

    borderRadius: 41,

    backgroundColor: '#EEF7FF',

    alignItems: 'center',
    justifyContent: 'center',
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: '800',

    color: '#222',

    marginTop: 16,
  },

  errorText: {
    color: '#777',

    marginTop: 7,

    textAlign: 'center',
  },

  retryButton: {
    marginTop: 22,

    height: 46,

    paddingHorizontal: 25,

    borderRadius: 23,

    backgroundColor: '#0087E8',

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    gap: 7,
  },

  retryText: {
    color: '#fff',
    fontWeight: '800',
  },
});
