import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import API from '../services/api';

import { Doctor } from '../types/doctor';

import PatientLayout from '../components/PatientLayout';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

export default function DoctorListScreen({ navigation }: any) {
  const { colors } = useAppTheme();

  const { width } = useWindowDimensions();

  const columns = width >= 1200 ? 2 : 1;

  const styles = React.useMemo(() => createStyles(colors), [colors]);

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
    <PatientLayout
      navigation={navigation}
      title='Find Doctors'
      scrollContent={false}
    >
      <View style={styles.screen}>
        {/* LOADING */}

        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size='large' color={colors.primary} />

            <Text style={styles.loadingText}>Loading doctors...</Text>
          </View>
        )}

        {/* ERROR STATE */}

        {!loading && error !== '' && (
          <View style={styles.center}>
            <View style={styles.errorIcon}>
              <Ionicons
                name='alert-circle-outline'
                size={42}
                color={colors.primary}
              />
            </View>

            <Text style={styles.errorTitle}>Unable to load doctors</Text>

            <Text style={styles.errorText}>{error}</Text>

            <Pressable style={styles.retryButton} onPress={loadDoctors}>
              <Ionicons name='refresh-outline' size={18} color='#FFFFFF' />

              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        )}

        {/* MAIN CONTENT */}

        {!loading && error === '' && (
          <View style={styles.container}>
            <Text style={styles.title}>Find the right doctor</Text>

            <Text style={styles.subtitle}>
              Search by doctor name, specialty or hospital.
            </Text>

            {/* SEARCH BOX */}

            <View style={styles.searchBox}>
              <Ionicons
                name='search-outline'
                size={21}
                color={colors.textMuted}
              />

              <TextInput
                value={keyword}
                onChangeText={setKeyword}
                placeholder='Search doctor...'
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />

              {keyword.length > 0 && (
                <Pressable onPress={() => setKeyword('')}>
                  <Ionicons
                    name='close-circle'
                    size={20}
                    color={colors.textMuted}
                  />
                </Pressable>
              )}
            </View>

            {/* RESULT HEADER */}

            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>Doctors</Text>

              <Text style={styles.resultCount}>
                {filteredDoctors.length} found
              </Text>
            </View>

            {/* DOCTOR LIST */}

            <FlatList
              key={`doctors-${columns}`}
              numColumns={columns}
              columnWrapperStyle={columns > 1 ? styles.columnRow : undefined}
              style={styles.list}
              data={filteredDoctors}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps='handled'
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <View style={styles.emptyIcon}>
                    <Ionicons
                      name='search-outline'
                      size={40}
                      color={colors.primary}
                    />
                  </View>

                  <Text style={styles.emptyTitle}>No doctors found</Text>

                  <Text style={styles.emptyText}>
                    Try another doctor name, specialty or hospital.
                  </Text>
                </View>
              }
              renderItem={({ item }) => (
                <Pressable
                  style={({ pressed }) => [
                    styles.doctorCard,

                    columns > 1 && styles.twoColumnCard,

                    pressed && {
                      opacity: 0.8,
                    },
                  ]}
                  onPress={() =>
                    navigation.navigate('DoctorDetail', {
                      doctorId: item.id,
                    })
                  }
                >
                  {/* DOCTOR AVATAR */}

                  <View style={styles.avatar}>
                    <Ionicons name='person' size={30} color={colors.primary} />
                  </View>

                  {/* DOCTOR INFORMATION */}

                  <View style={styles.doctorInfo}>
                    <Text style={styles.doctorName}>
                      {item.user?.fullName || `Doctor #${item.id}`}
                    </Text>

                    <Text style={styles.specialty}>{item.specialty}</Text>

                    <View style={styles.infoRow}>
                      <Ionicons
                        name='business-outline'
                        size={14}
                        color={colors.textMuted}
                      />

                      <Text style={styles.infoText}>{item.hospital}</Text>
                    </View>

                    <View style={styles.bottomInfo}>
                      <View style={styles.infoRow}>
                        <Ionicons
                          name='briefcase-outline'
                          size={14}
                          color={colors.textMuted}
                        />

                        <Text style={styles.infoText}>
                          {item.experience} years
                        </Text>
                      </View>

                      <View style={styles.rating}>
                        <Ionicons name='star' size={14} color={colors.gold} />

                        <Text style={styles.ratingText}>{item.rating}</Text>
                      </View>
                    </View>
                  </View>

                  <Ionicons
                    name='chevron-forward'
                    size={21}
                    color={colors.textMuted}
                  />
                </Pressable>
              )}
            />
          </View>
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
      paddingHorizontal: 0,
      paddingTop: 0,
    },

    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 30,
    },

    loadingText: {
      marginTop: 12,
      color: colors.textMuted,
    },

    title: {
      fontSize: 25,
      fontWeight: '800',
      color: colors.text,
    },

    subtitle: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 5,
      marginBottom: 20,
    },

    searchBox: {
      height: 48,

      flexDirection: 'row',
      alignItems: 'center',

      backgroundColor: colors.surface,

      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,

      paddingHorizontal: 15,
      marginBottom: 24,

      shadowColor: colors.shadow,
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
      color: colors.text,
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
      color: colors.text,
    },

    resultCount: {
      color: colors.primary,
      fontWeight: '700',
      fontSize: 13,
    },

    list: {
      flex: 1,
      minHeight: 0,
    },

    columnRow: {
      gap: 12,
    },

    twoColumnCard: {
      flex: 1,
      maxWidth: '50%',
    },

    listContent: {
      paddingBottom: 35,
    },

    doctorCard: {
      borderWidth: 1,
      borderColor: colors.border,

      flexDirection: 'row',
      alignItems: 'center',

      backgroundColor: colors.surface,
      borderRadius: 16,

      padding: 16,
      marginBottom: 12,

      shadowColor: colors.shadow,
      shadowOpacity: 0.05,
      shadowRadius: 10,

      shadowOffset: {
        width: 0,
        height: 4,
      },
    },

    avatar: {
      width: 54,
      height: 54,

      borderRadius: 17,

      backgroundColor: colors.primarySoft,

      alignItems: 'center',
      justifyContent: 'center',

      marginRight: 14,
    },

    doctorInfo: {
      flex: 1,
      minWidth: 0,
    },

    doctorName: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
    },

    specialty: {
      color: colors.primary,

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
      color: colors.textMuted,
      fontSize: 13,
    },

    bottomInfo: {
      flexDirection: 'row',
      alignItems: 'center',

      marginTop: 7,

      gap: 12,
      flexWrap: 'wrap',
    },

    rating: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },

    ratingText: {
      color: colors.textSecondary,
      fontSize: 13,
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

      backgroundColor: colors.primarySoft,

      alignItems: 'center',
      justifyContent: 'center',
    },

    emptyTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,

      marginTop: 18,
    },

    emptyText: {
      color: colors.textMuted,

      textAlign: 'center',
      lineHeight: 20,

      marginTop: 7,
    },

    errorIcon: {
      width: 82,
      height: 82,

      borderRadius: 41,

      backgroundColor: colors.primarySoft,

      alignItems: 'center',
      justifyContent: 'center',
    },

    errorTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,

      marginTop: 16,
    },

    errorText: {
      color: colors.textMuted,

      marginTop: 7,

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
  });
