import React, { useEffect, useMemo, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import API from '../services/api';
import { getUser } from '../storage/authStorage';

import PatientLayout from '../components/PatientLayout';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

type BookingMode = 'SCHEDULE' | 'CUSTOM';

export default function BookingScreen({ route, navigation }: any) {
  const { colors } = useAppTheme();

  const styles = useMemo(() => createStyles(colors), [colors]);

  const doctor = route?.params?.doctor;

  const [schedules, setSchedules] = useState<any[]>([]);

  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);

  const [bookingMode, setBookingMode] = useState<BookingMode>('SCHEDULE');

  const [customDate, setCustomDate] = useState('');
  const [customTime, setCustomTime] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  const loadSchedules = async () => {
    try {
      setLoading(true);
      setError('');

      if (!doctor?.id) {
        setError('Không tìm thấy thông tin bác sĩ.');
        return;
      }

      const response = await API.get(`/schedules?doctorId=${doctor.id}`);

      setSchedules(response.data);
    } catch (error: any) {
      console.log(
        'LOAD SCHEDULE ERROR:',
        error?.response?.data || error.message,
      );

      setError('Không thể tải lịch làm việc của bác sĩ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  // Nhóm lịch theo ngày

  const schedulesByDate = useMemo(() => {
    const groups: Record<string, any[]> = {};

    schedules.forEach((schedule) => {
      if (!groups[schedule.date]) {
        groups[schedule.date] = [];
      }

      groups[schedule.date].push(schedule);
    });

    return groups;
  }, [schedules]);

  const availableCount = schedules.filter(
    (item) => item.status === 'AVAILABLE',
  ).length;

  const bookedCount = schedules.filter(
    (item) => item.status === 'BOOKED',
  ).length;

  // Xác nhận đặt lịch

  const confirmBooking = async () => {
    const user = await getUser();

    if (!user) {
      Alert.alert('Thông báo', 'Bạn cần đăng nhập lại.');

      navigation.replace('Login');
      return;
    }

    if (!reason.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập lý do khám.');

      return;
    }

    if (bookingMode === 'SCHEDULE' && !selectedSchedule) {
      Alert.alert('Thông báo', 'Vui lòng chọn một khung giờ.');

      return;
    }

    if (bookingMode === 'CUSTOM') {
      if (!customDate.trim() || !customTime.trim()) {
        Alert.alert('Thông báo', 'Vui lòng nhập ngày và giờ mong muốn.');

        return;
      }

      const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

      if (!timeRegex.test(customTime.trim())) {
        Alert.alert(
          'Giờ không hợp lệ',
          'Vui lòng nhập giờ theo dạng HH:mm. Ví dụ: 17:30',
        );

        return;
      }
    }

    try {
      setBooking(true);

      if (bookingMode === 'SCHEDULE') {
        await API.post('/appointments', {
          patientId: user.id,
          doctorId: doctor.id,
          scheduleId: selectedSchedule.id,
          reason: reason.trim(),
        });
      } else {
        await API.post('/appointments', {
          patientId: user.id,
          doctorId: doctor.id,
          appointmentDate: customDate.trim(),
          appointmentTime: customTime.trim(),
          reason: reason.trim(),
        });
      }

      Alert.alert(
        'Request sent',
        bookingMode === 'CUSTOM'
          ? 'Đã gửi giờ khám mong muốn. Vui lòng chờ bác sĩ xác nhận.'
          : 'Đặt lịch thành công. Vui lòng chờ bác sĩ xác nhận.',
      );

      navigation.navigate('Appointments');
    } catch (error: any) {
      console.log('BOOKING ERROR:', error?.response?.data || error.message);

      Alert.alert(
        'Không thể đặt lịch',
        error?.response?.data?.message || 'Đã xảy ra lỗi.',
      );

      // Reload lại slot vì có thể
      // người khác vừa đặt trước.

      loadSchedules();
    } finally {
      setBooking(false);
    }
  };

  return (
    <PatientLayout
      navigation={navigation}
      title='Book Appointment'
      subtitle='Choose an available time or request another time'
    >
      {/* DOCTOR INFORMATION */}

      <View style={styles.doctorCard}>
        <View style={styles.avatar}>
          <Ionicons name='person' size={36} color={colors.primary} />
        </View>

        <View style={styles.doctorInfo}>
          <Text style={styles.doctorName}>
            {doctor?.user?.fullName || 'Doctor'}
          </Text>

          <Text style={styles.specialty}>{doctor?.specialty}</Text>

          <View style={styles.hospitalRow}>
            <Ionicons
              name='business-outline'
              size={14}
              color={colors.textMuted}
            />

            <Text style={styles.hospital}>{doctor?.hospital}</Text>
          </View>
        </View>

        <View style={styles.rating}>
          <Ionicons name='star' size={14} color={colors.gold} />

          <Text style={styles.ratingText}>{doctor?.rating}</Text>
        </View>
      </View>

      {/* BOOKING MODE */}

      <View style={styles.modeCard}>
        <Text style={styles.modeTitle}>How would you like to book?</Text>

        <View style={styles.modeRow}>
          <Pressable
            style={[
              styles.modeButton,
              bookingMode === 'SCHEDULE' && styles.modeButtonActive,
            ]}
            onPress={() => {
              setBookingMode('SCHEDULE');
              setSelectedSchedule(null);
            }}
          >
            <Ionicons
              name='calendar-outline'
              size={20}
              color={bookingMode === 'SCHEDULE' ? '#FFFFFF' : colors.primary}
            />

            <View>
              <Text
                style={[
                  styles.modeButtonTitle,
                  bookingMode === 'SCHEDULE' && styles.modeButtonTitleActive,
                ]}
              >
                Available schedule
              </Text>

              <Text
                style={[
                  styles.modeButtonSub,
                  bookingMode === 'SCHEDULE' && styles.modeButtonSubActive,
                ]}
              >
                Select a doctor time slot
              </Text>
            </View>
          </Pressable>

          <Pressable
            style={[
              styles.modeButton,
              bookingMode === 'CUSTOM' && styles.modeButtonActive,
            ]}
            onPress={() => {
              setBookingMode('CUSTOM');
              setSelectedSchedule(null);
            }}
          >
            <Ionicons
              name='time-outline'
              size={20}
              color={bookingMode === 'CUSTOM' ? '#FFFFFF' : colors.primary}
            />

            <View>
              <Text
                style={[
                  styles.modeButtonTitle,
                  bookingMode === 'CUSTOM' && styles.modeButtonTitleActive,
                ]}
              >
                Request another time
              </Text>

              <Text
                style={[
                  styles.modeButtonSub,
                  bookingMode === 'CUSTOM' && styles.modeButtonSubActive,
                ]}
              >
                Wait for doctor approval
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* AVAILABLE SCHEDULE */}

      {bookingMode === 'SCHEDULE' && (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Doctor working hours</Text>

              <Text style={styles.sectionDescription}>
                Select an available appointment slot.
              </Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.availableStat}>
                <Text style={styles.availableStatText}>
                  {availableCount} available
                </Text>
              </View>

              <View style={styles.bookedStat}>
                <Text style={styles.bookedStatText}>{bookedCount} booked</Text>
              </View>
            </View>
          </View>

          {/* LEGEND */}

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, styles.legendAvailable]} />

              <Text style={styles.legendText}>Available</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendBox, styles.legendSelected]} />

              <Text style={styles.legendText}>Selected</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendBox, styles.legendBooked]} />

              <Text style={styles.legendText}>Already booked</Text>
            </View>
          </View>

          {loading ? (
            <View style={styles.loading}>
              <ActivityIndicator size='large' color={colors.primary} />

              <Text style={styles.loadingText}>Loading working hours...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <Ionicons
                name='alert-circle-outline'
                size={38}
                color={colors.primary}
              />

              <Text style={styles.emptyTitle}>Unable to load schedules</Text>

              <Text style={styles.emptyText}>{error}</Text>

              <Pressable style={styles.retryButton} onPress={loadSchedules}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : Object.keys(schedulesByDate).length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name='calendar-outline'
                size={40}
                color={colors.primary}
              />

              <Text style={styles.emptyTitle}>No schedule</Text>

              <Text style={styles.emptyText}>
                You can request another time instead.
              </Text>
            </View>
          ) : (
            Object.entries(schedulesByDate).map(([date, daySchedules]) => (
              <View key={date} style={styles.dateSection}>
                <View style={styles.dateHeader}>
                  <View style={styles.dateIcon}>
                    <Ionicons
                      name='calendar-outline'
                      size={18}
                      color={colors.primary}
                    />
                  </View>

                  <Text style={styles.dateText}>{date}</Text>
                </View>

                <View style={styles.slotGrid}>
                  {daySchedules.map((slot: any) => {
                    const booked = slot.status === 'BOOKED';

                    const selected = selectedSchedule?.id === slot.id;

                    return (
                      <Pressable
                        key={slot.id}
                        disabled={booked}
                        style={[
                          styles.slot,
                          booked && styles.slotBooked,
                          selected && styles.slotSelected,
                        ]}
                        onPress={() => setSelectedSchedule(slot)}
                      >
                        <Ionicons
                          name={booked ? 'lock-closed-outline' : 'time-outline'}
                          size={15}
                          color={
                            booked
                              ? colors.textMuted
                              : selected
                                ? '#FFFFFF'
                                : colors.primary
                          }
                        />

                        <Text
                          style={[
                            styles.slotTime,
                            booked && styles.slotTimeBooked,
                            selected && styles.slotTimeSelected,
                          ]}
                        >
                          {slot.time}
                        </Text>

                        {booked && (
                          <Text style={styles.bookedLabel}>BOOKED</Text>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* CUSTOM DATE AND TIME */}

      {bookingMode === 'CUSTOM' && (
        <View style={styles.sectionCard}>
          <View style={styles.customHeader}>
            <View style={styles.customIcon}>
              <Ionicons name='time-outline' size={25} color={colors.primary} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>Request another time</Text>

              <Text style={styles.sectionDescription}>
                This request will stay pending until the doctor approves it.
              </Text>
            </View>
          </View>

          <View style={styles.customForm}>
            <View style={styles.customField}>
              <Text style={styles.inputLabel}>Preferred date</Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name='calendar-outline'
                  size={19}
                  color={colors.primary}
                />

                <TextInput
                  value={customDate}
                  onChangeText={setCustomDate}
                  placeholder='2026-09-25'
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>

              <Text style={styles.inputHint}>Format: YYYY-MM-DD</Text>
            </View>

            <View style={styles.customField}>
              <Text style={styles.inputLabel}>Preferred time</Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name='time-outline'
                  size={19}
                  color={colors.primary}
                />

                <TextInput
                  value={customTime}
                  onChangeText={setCustomTime}
                  placeholder='17:30'
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>

              <Text style={styles.inputHint}>Format: HH:mm</Text>
            </View>
          </View>

          <View style={styles.pendingNotice}>
            <Ionicons
              name='information-circle-outline'
              size={21}
              color={colors.warning}
            />

            <Text style={styles.pendingText}>
              Requested times are not confirmed automatically. The doctor will
              review your request before confirmation.
            </Text>
          </View>
        </View>
      )}

      {/* REASON FOR VISIT */}

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Reason for visit</Text>

        <Text style={styles.sectionDescription}>
          Give the doctor a short description before your appointment.
        </Text>

        <View style={styles.reasonBox}>
          <TextInput
            multiline
            value={reason}
            onChangeText={setReason}
            placeholder='Example: I have had a headache for 3 days...'
            placeholderTextColor={colors.textMuted}
            maxLength={300}
            style={styles.reasonInput}
          />

          <Text style={styles.counter}>{reason.length}/300</Text>
        </View>
      </View>

      {/* APPOINTMENT SUMMARY */}

      {((bookingMode === 'SCHEDULE' && selectedSchedule) ||
        (bookingMode === 'CUSTOM' && customDate && customTime)) && (
        <View style={styles.summary}>
          <View style={styles.summaryHeader}>
            <View style={styles.summaryIcon}>
              <Ionicons
                name='checkmark-circle'
                size={21}
                color={colors.success}
              />
            </View>

            <View>
              <Text style={styles.summaryTitle}>Appointment summary</Text>

              <Text style={styles.summarySub}>
                Review your request before confirming
              </Text>
            </View>
          </View>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Doctor</Text>

              <Text style={styles.summaryValue}>{doctor?.user?.fullName}</Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Specialty</Text>

              <Text style={styles.summaryValue}>{doctor?.specialty}</Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Date</Text>

              <Text style={styles.summaryValue}>
                {bookingMode === 'SCHEDULE'
                  ? selectedSchedule?.date
                  : customDate}
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Time</Text>

              <Text style={styles.summaryValue}>
                {bookingMode === 'SCHEDULE'
                  ? selectedSchedule?.time
                  : customTime}
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Request type</Text>

              <Text style={styles.summaryValue}>
                {bookingMode === 'SCHEDULE'
                  ? 'Doctor schedule'
                  : 'Custom request'}
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Status after booking</Text>

              <Text style={styles.pendingValue}>PENDING</Text>
            </View>
          </View>
        </View>
      )}

      {/* CONFIRM BUTTON */}

      <Pressable onPress={confirmBooking} disabled={booking}>
        <LinearGradient
          colors={booking ? ['#64748B', '#475569'] : ['#0875D1', '#0756B8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.confirmButton}
        >
          {booking ? (
            <ActivityIndicator color='#FFFFFF' />
          ) : (
            <>
              <Ionicons
                name='checkmark-circle-outline'
                size={21}
                color='#FFFFFF'
              />

              <Text style={styles.confirmText}>SEND APPOINTMENT REQUEST</Text>
            </>
          )}
        </LinearGradient>
      </Pressable>
    </PatientLayout>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    doctorCard: {
      backgroundColor: colors.primarySoft,
      borderRadius: 24,
      padding: 20,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
    },

    avatar: {
      width: 66,
      height: 66,
      borderRadius: 21,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
    },

    doctorInfo: {
      flex: 1,
    },

    doctorName: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '800',
    },

    specialty: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
      marginTop: 4,
    },

    hospitalRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 7,
    },

    hospital: {
      color: colors.textMuted,
      fontSize: 12,
    },

    rating: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.warningSoft,
      borderRadius: 14,
      paddingHorizontal: 10,
      paddingVertical: 7,
      gap: 4,
    },

    ratingText: {
      color: colors.warning,
      fontSize: 12,
      fontWeight: '800',
    },

    modeCard: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 20,
      marginBottom: 18,
      shadowColor: colors.shadow,
      shadowOpacity: 0.05,
      shadowRadius: 10,
      shadowOffset: {
        width: 0,
        height: 4,
      },
    },

    modeTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 14,
    },

    modeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },

    modeButton: {
      flexGrow: 1,
      flexBasis: 250,
      minHeight: 75,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceSecondary,
      padding: 15,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
    },

    modeButtonActive: {
      backgroundColor: '#0756B8',
      borderColor: '#0756B8',
    },

    modeButtonTitle: {
      color: colors.text,
      fontWeight: '800',
      fontSize: 13,
    },

    modeButtonTitleActive: {
      color: '#FFFFFF',
    },

    modeButtonSub: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 4,
    },

    modeButtonSubActive: {
      color: '#DCEFFF',
    },

    sectionCard: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 21,
      marginBottom: 18,
      shadowColor: colors.shadow,
      shadowOpacity: 0.045,
      shadowRadius: 10,
      shadowOffset: {
        width: 0,
        height: 4,
      },
    },

    sectionHeader: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 12,
      marginBottom: 15,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '800',
    },

    sectionDescription: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 4,
      lineHeight: 19,
    },

    statsRow: {
      flexDirection: 'row',
      gap: 7,
    },

    availableStat: {
      backgroundColor: colors.successSoft,
      borderRadius: 12,
      paddingHorizontal: 9,
      paddingVertical: 6,
    },

    availableStatText: {
      color: colors.success,
      fontSize: 12,
      fontWeight: '800',
    },

    bookedStat: {
      backgroundColor: colors.dangerSoft,
      borderRadius: 12,
      paddingHorizontal: 9,
      paddingVertical: 6,
    },

    bookedStatText: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: '800',
    },

    legend: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 14,
      paddingBottom: 18,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: 5,
    },

    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },

    legendBox: {
      width: 15,
      height: 15,
      borderRadius: 5,
    },

    legendAvailable: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceSecondary,
    },

    legendSelected: {
      backgroundColor: '#0756B8',
    },

    legendBooked: {
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.danger,
    },

    legendText: {
      color: colors.textMuted,
      fontSize: 12,
    },

    dateSection: {
      marginTop: 20,
    },

    dateHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 11,
      gap: 8,
    },

    dateIcon: {
      width: 34,
      height: 34,
      borderRadius: 11,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    dateText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '800',
    },

    slotGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 9,
    },

    slot: {
      minWidth: 94,
      height: 46,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceSecondary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 11,
      gap: 5,
    },

    slotSelected: {
      backgroundColor: '#0756B8',
      borderColor: '#0756B8',
    },

    slotBooked: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.danger,
      opacity: 0.75,
    },

    slotTime: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '800',
    },

    slotTimeSelected: {
      color: '#FFFFFF',
    },

    slotTimeBooked: {
      color: colors.textMuted,
    },

    bookedLabel: {
      color: colors.danger,
      fontSize: 10,
      fontWeight: '800',
    },

    loading: {
      paddingVertical: 55,
      alignItems: 'center',
    },

    loadingText: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 10,
    },

    emptyState: {
      alignItems: 'center',
      paddingVertical: 45,
    },

    emptyTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '800',
      marginTop: 12,
    },

    emptyText: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 5,
      textAlign: 'center',
    },

    retryButton: {
      marginTop: 14,
      backgroundColor: '#0756B8',
      borderRadius: 13,
      paddingHorizontal: 18,
      paddingVertical: 12,
    },

    retryText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '800',
    },

    customHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 20,
    },

    customIcon: {
      width: 50,
      height: 50,
      borderRadius: 16,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    customForm: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 13,
    },

    customField: {
      flexGrow: 1,
      flexBasis: 240,
    },

    inputLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '800',
      marginBottom: 7,
    },

    inputBox: {
      height: 48,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      backgroundColor: colors.surfaceSecondary,
      paddingHorizontal: 13,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },

    input: {
      flex: 1,
      height: '100%',
      fontSize: 14,
      color: colors.text,
    },

    inputHint: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 5,
    },

    pendingNotice: {
      backgroundColor: colors.warningSoft,
      borderRadius: 15,
      padding: 13,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      marginTop: 16,
    },

    pendingText: {
      color: colors.warning,
      fontSize: 13,
      lineHeight: 19,
      flex: 1,
    },

    reasonBox: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,
      backgroundColor: colors.surfaceSecondary,
      marginTop: 14,
    },

    reasonInput: {
      minHeight: 110,
      padding: 14,
      textAlignVertical: 'top',
      color: colors.text,
      fontSize: 14,
    },

    counter: {
      color: colors.textMuted,
      fontSize: 12,
      textAlign: 'right',
      paddingRight: 12,
      paddingBottom: 9,
    },

    summary: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 21,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: colors.border,
    },

    summaryHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      paddingBottom: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: 5,
    },

    summaryIcon: {
      width: 40,
      height: 40,
      borderRadius: 13,
      backgroundColor: colors.successSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    summaryTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '800',
    },

    summarySub: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },

    summaryGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },

    summaryItem: {
      flexGrow: 1,
      flexBasis: 220,
      paddingVertical: 11,
    },

    summaryLabel: {
      color: colors.textMuted,
      fontSize: 12,
      marginBottom: 4,
    },

    summaryValue: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '800',
    },

    pendingValue: {
      color: colors.warning,
      fontSize: 13,
      fontWeight: '800',
    },

    confirmButton: {
      height: 50,
      borderRadius: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      shadowColor: colors.shadow,
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: {
        width: 0,
        height: 5,
      },
    },

    confirmText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '800',
      letterSpacing: 0.3,
    },
  });
