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

type BookingMode = 'SCHEDULE' | 'CUSTOM';

export default function BookingScreen({ route, navigation }: any) {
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

  /*
   * Nhóm lịch theo ngày
   */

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

      /*
       * Reload lại slot vì có thể
       * người khác vừa đặt trước
       */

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
      {/* DOCTOR */}
      <View style={styles.doctorCard}>
        <View style={styles.avatar}>
          <Ionicons name='person' size={36} color='#0087E8' />
        </View>

        <View style={styles.doctorInfo}>
          <Text style={styles.doctorName}>
            {doctor?.user?.fullName || 'Doctor'}
          </Text>

          <Text style={styles.specialty}>{doctor?.specialty}</Text>

          <View style={styles.hospitalRow}>
            <Ionicons name='business-outline' size={14} color='#84919D' />

            <Text style={styles.hospital}>{doctor?.hospital}</Text>
          </View>
        </View>

        <View style={styles.rating}>
          <Ionicons name='star' size={14} color='#F5B700' />

          <Text style={styles.ratingText}>{doctor?.rating}</Text>
        </View>
      </View>

      {/* MODE */}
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
              color={bookingMode === 'SCHEDULE' ? '#fff' : '#0087E8'}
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
              color={bookingMode === 'CUSTOM' ? '#fff' : '#0087E8'}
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

      {/* SCHEDULE */}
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
              <ActivityIndicator size='large' color='#0087E8' />

              <Text style={styles.loadingText}>Loading working hours...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <Ionicons name='alert-circle-outline' size={38} color='#0087E8' />

              <Text style={styles.emptyTitle}>Unable to load schedules</Text>

              <Text style={styles.emptyText}>{error}</Text>

              <Pressable style={styles.retryButton} onPress={loadSchedules}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : Object.keys(schedulesByDate).length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name='calendar-outline' size={40} color='#0087E8' />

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
                      color='#0087E8'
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
                            booked ? '#9EA5AB' : selected ? '#fff' : '#0087E8'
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

      {/* CUSTOM */}
      {bookingMode === 'CUSTOM' && (
        <View style={styles.sectionCard}>
          <View style={styles.customHeader}>
            <View style={styles.customIcon}>
              <Ionicons name='time-outline' size={25} color='#0087E8' />
            </View>

            <View
              style={{
                flex: 1,
              }}
            >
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
                <Ionicons name='calendar-outline' size={19} color='#0087E8' />

                <TextInput
                  value={customDate}
                  onChangeText={setCustomDate}
                  placeholder='2026-09-25'
                  placeholderTextColor='#9EA7AF'
                  style={styles.input}
                />
              </View>

              <Text style={styles.inputHint}>Format: YYYY-MM-DD</Text>
            </View>

            <View style={styles.customField}>
              <Text style={styles.inputLabel}>Preferred time</Text>

              <View style={styles.inputBox}>
                <Ionicons name='time-outline' size={19} color='#0087E8' />

                <TextInput
                  value={customTime}
                  onChangeText={setCustomTime}
                  placeholder='17:30'
                  placeholderTextColor='#9EA7AF'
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
              color='#B17B00'
            />

            <Text style={styles.pendingText}>
              Requested times are not confirmed automatically. The doctor will
              review your request before confirmation.
            </Text>
          </View>
        </View>
      )}

      {/* REASON */}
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
            placeholderTextColor='#A0A9B2'
            maxLength={300}
            style={styles.reasonInput}
          />

          <Text style={styles.counter}>{reason.length}/300</Text>
        </View>
      </View>

      {/* SUMMARY */}
      {((bookingMode === 'SCHEDULE' && selectedSchedule) ||
        (bookingMode === 'CUSTOM' && customDate && customTime)) && (
        <View style={styles.summary}>
          <View style={styles.summaryHeader}>
            <View style={styles.summaryIcon}>
              <Ionicons name='checkmark-circle' size={21} color='#18A66A' />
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

      {/* CONFIRM */}
      <Pressable onPress={confirmBooking} disabled={booking}>
        <LinearGradient
          colors={booking ? ['#CAD0D5', '#B8BEC4'] : ['#F6C85F', '#EFAE35']}
          start={{
            x: 0,
            y: 0,
          }}
          end={{
            x: 1,
            y: 0,
          }}
          style={styles.confirmButton}
        >
          {booking ? (
            <ActivityIndicator color='#fff' />
          ) : (
            <>
              <Ionicons
                name='checkmark-circle-outline'
                size={21}
                color='#fff'
              />

              <Text style={styles.confirmText}>SEND APPOINTMENT REQUEST</Text>
            </>
          )}
        </LinearGradient>
      </Pressable>
    </PatientLayout>
  );
}

const styles = StyleSheet.create({
  doctorCard: {
    backgroundColor: '#EAF6FF',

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

    backgroundColor: '#FFFFFF',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 14,
  },

  doctorInfo: {
    flex: 1,
  },

  doctorName: {
    color: '#1B2732',

    fontSize: 17,

    fontWeight: '800',
  },

  specialty: {
    color: '#0087E8',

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
    color: '#7A8792',

    fontSize: 11,
  },

  rating: {
    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: '#FFF7D8',

    borderRadius: 14,

    paddingHorizontal: 10,

    paddingVertical: 7,

    gap: 4,
  },

  ratingText: {
    color: '#755900',

    fontSize: 11,

    fontWeight: '800',
  },

  modeCard: {
    backgroundColor: '#FFFFFF',

    borderRadius: 24,

    padding: 20,

    marginBottom: 18,

    shadowColor: '#192B3D',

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

    color: '#26323E',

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

    borderColor: '#E0E6EB',

    backgroundColor: '#FAFCFD',

    padding: 15,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 11,
  },

  modeButtonActive: {
    backgroundColor: '#0087E8',

    borderColor: '#0087E8',
  },

  modeButtonTitle: {
    color: '#34414C',

    fontWeight: '800',

    fontSize: 13,
  },

  modeButtonTitleActive: {
    color: '#fff',
  },

  modeButtonSub: {
    color: '#8B97A2',

    fontSize: 10,

    marginTop: 4,
  },

  modeButtonSubActive: {
    color: '#DCEFFF',
  },

  sectionCard: {
    backgroundColor: '#FFFFFF',

    borderRadius: 24,

    padding: 21,

    marginBottom: 18,

    shadowColor: '#192B3D',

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
    color: '#25313D',

    fontSize: 17,

    fontWeight: '800',
  },

  sectionDescription: {
    color: '#8B96A0',

    fontSize: 11,

    marginTop: 4,

    lineHeight: 17,
  },

  statsRow: {
    flexDirection: 'row',

    gap: 7,
  },

  availableStat: {
    backgroundColor: '#EAF8F1',

    borderRadius: 12,

    paddingHorizontal: 9,

    paddingVertical: 6,
  },

  availableStatText: {
    color: '#19885E',

    fontSize: 10,

    fontWeight: '800',
  },

  bookedStat: {
    backgroundColor: '#F1F2F3',

    borderRadius: 12,

    paddingHorizontal: 9,

    paddingVertical: 6,
  },

  bookedStatText: {
    color: '#737A80',

    fontSize: 10,

    fontWeight: '800',
  },

  legend: {
    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: 14,

    paddingBottom: 18,

    borderBottomWidth: 1,

    borderBottomColor: '#EEF1F3',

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

    borderColor: '#A8CFEF',

    backgroundColor: '#F5FAFE',
  },

  legendSelected: {
    backgroundColor: '#0087E8',
  },

  legendBooked: {
    backgroundColor: '#D9DDE0',
  },

  legendText: {
    color: '#7C8893',

    fontSize: 10,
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

    backgroundColor: '#EAF6FF',

    alignItems: 'center',
    justifyContent: 'center',
  },

  dateText: {
    color: '#35414C',

    fontSize: 13,

    fontWeight: '800',
  },

  slotGrid: {
    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: 9,
  },

  slot: {
    minWidth: 94,

    height: 50,

    borderRadius: 15,

    borderWidth: 1,

    borderColor: '#B9D9F1',

    backgroundColor: '#F8FCFF',

    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: 11,

    gap: 5,
  },

  slotSelected: {
    backgroundColor: '#0087E8',

    borderColor: '#0087E8',
  },

  slotBooked: {
    backgroundColor: '#E7E9EB',

    borderColor: '#E0E2E4',

    opacity: 0.75,
  },

  slotTime: {
    color: '#126DAE',

    fontSize: 12,

    fontWeight: '800',
  },

  slotTimeSelected: {
    color: '#fff',
  },

  slotTimeBooked: {
    color: '#93999E',
  },

  bookedLabel: {
    color: '#999FA4',

    fontSize: 7,

    fontWeight: '800',
  },

  loading: {
    paddingVertical: 55,

    alignItems: 'center',
  },

  loadingText: {
    color: '#8B97A2',

    fontSize: 11,

    marginTop: 10,
  },

  emptyState: {
    alignItems: 'center',

    paddingVertical: 45,
  },

  emptyTitle: {
    color: '#34414C',

    fontSize: 15,

    fontWeight: '800',

    marginTop: 12,
  },

  emptyText: {
    color: '#8B97A2',

    fontSize: 11,

    marginTop: 5,

    textAlign: 'center',
  },

  retryButton: {
    marginTop: 14,

    backgroundColor: '#0087E8',

    borderRadius: 16,

    paddingHorizontal: 18,

    paddingVertical: 9,
  },

  retryText: {
    color: '#fff',

    fontSize: 11,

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

    backgroundColor: '#EAF6FF',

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
    color: '#44515C',

    fontSize: 11,

    fontWeight: '800',

    marginBottom: 7,
  },

  inputBox: {
    height: 52,

    borderWidth: 1,

    borderColor: '#DFE5EA',

    borderRadius: 15,

    backgroundColor: '#FAFCFD',

    paddingHorizontal: 13,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 8,
  },

  input: {
    flex: 1,

    height: '100%',

    fontSize: 12,

    color: '#34414C',
  },

  inputHint: {
    color: '#9AA4AD',

    fontSize: 9,

    marginTop: 5,
  },

  pendingNotice: {
    backgroundColor: '#FFF8E4',

    borderRadius: 15,

    padding: 13,

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: 8,

    marginTop: 16,
  },

  pendingText: {
    color: '#886800',

    fontSize: 10,

    lineHeight: 16,

    flex: 1,
  },

  reasonBox: {
    borderWidth: 1,

    borderColor: '#DFE5EA',

    borderRadius: 17,

    backgroundColor: '#FAFCFD',

    marginTop: 14,
  },

  reasonInput: {
    minHeight: 110,

    padding: 14,

    textAlignVertical: 'top',

    color: '#34414C',

    fontSize: 12,
  },

  counter: {
    color: '#A2ABB3',

    fontSize: 9,

    textAlign: 'right',

    paddingRight: 12,

    paddingBottom: 9,
  },

  summary: {
    backgroundColor: '#FFFFFF',

    borderRadius: 24,

    padding: 21,

    marginBottom: 18,

    borderWidth: 1,

    borderColor: '#E8F1F7',
  },

  summaryHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 9,

    paddingBottom: 15,

    borderBottomWidth: 1,

    borderBottomColor: '#EEF1F3',

    marginBottom: 5,
  },

  summaryIcon: {
    width: 40,
    height: 40,

    borderRadius: 13,

    backgroundColor: '#EAF8F1',

    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryTitle: {
    color: '#26323E',

    fontSize: 14,

    fontWeight: '800',
  },

  summarySub: {
    color: '#929DA6',

    fontSize: 9,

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
    color: '#9AA4AD',

    fontSize: 9,

    marginBottom: 4,
  },

  summaryValue: {
    color: '#36434E',

    fontSize: 12,

    fontWeight: '800',
  },

  pendingValue: {
    color: '#B98200',

    fontSize: 11,

    fontWeight: '800',
  },

  confirmButton: {
    height: 55,

    borderRadius: 28,

    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    gap: 8,

    shadowColor: '#EFAE35',

    shadowOpacity: 0.18,

    shadowRadius: 10,

    shadowOffset: {
      width: 0,
      height: 5,
    },
  },

  confirmText: {
    color: '#fff',

    fontSize: 12,

    fontWeight: '800',

    letterSpacing: 0.3,
  },
});
