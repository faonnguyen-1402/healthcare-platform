import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PatientLayout from '../components/PatientLayout';
import API from '../services/api';
import { getUser } from '../storage/authStorage';
import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

interface Prescription {
  id: number;
  medicine: string;
  dosage: string;
  instruction: string;
}

interface Review {
  id: number;
  appointmentId: number;
  rating: number;
  comment?: string | null;
  createdAt?: string;
}

interface MedicalRecord {
  id: number;
  appointmentId: number;
  patientId: number;
  doctorId: number;
  symptoms?: string | null;
  diagnosis: string;
  note?: string | null;
  createdAt: string;
  appointment?: {
    id: number;
    appointmentDate?: string | null;
    appointmentTime?: string | null;
    reason?: string | null;
    status: string;
  };
  doctor?: {
    id: number;
    specialty: string;
    hospital: string;
    experience: number;
    rating: number;
    user?: {
      id: number;
      fullName: string;
      email?: string;
      phone?: string;
    };
  };
  prescriptions: Prescription[];
}

export default function MedicalHistoryScreen({ navigation }: any) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { width, height } = useWindowDimensions();

  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(
    null,
  );
  const [reviewRecord, setReviewRecord] = useState<MedicalRecord | null>(null);
  const [reviews, setReviews] = useState<Record<number, Review | null>>({});
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [error, setError] = useState('');

  const loadReviewData = async (medicalRecords: MedicalRecord[]) => {
    const reviewData: Record<number, Review | null> = {};

    await Promise.all(
      medicalRecords.map(async (record) => {
        try {
          const response = await API.get(
            `/reviews/appointment/${record.appointmentId}`,
          );
          reviewData[record.appointmentId] = response.data || null;
        } catch (error) {
          reviewData[record.appointmentId] = null;
        }
      }),
    );

    setReviews(reviewData);
  };

  const loadRecords = async () => {
    try {
      setLoading(true);
      setError('');

      const user = await getUser();

      if (!user) {
        setError('Không tìm thấy thông tin người dùng.');
        return;
      }

      const response = await API.get(
        `/medical-records/patient?patientId=${user.id}`,
      );

      const data = response.data || [];
      setRecords(data);

      await loadReviewData(data);
    } catch (error: any) {
      console.log(
        'MEDICAL HISTORY ERROR:',
        error?.response?.data || error.message,
      );

      setError(
        error?.response?.data?.message || 'Không thể tải lịch sử khám bệnh.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const closeMedicalModal = () => {
    setSelectedRecord(null);
  };

  const openReviewModal = (record: MedicalRecord) => {
    const existingReview = reviews[record.appointmentId];

    if (existingReview) {
      Alert.alert(
        'Already reviewed',
        'You have already reviewed this appointment.',
      );
      return;
    }

    setSelectedRecord(null);
    setReviewRecord(record);
    setRating(5);
    setReviewComment('');
  };

  const closeReviewModal = () => {
    if (submittingReview) return;

    setReviewRecord(null);
    setRating(5);
    setReviewComment('');
  };

  const submitReview = async () => {
    if (!reviewRecord) return;

    if (rating < 1 || rating > 5) {
      Alert.alert(
        'Rating required',
        'Please choose a rating from 1 to 5 stars.',
      );
      return;
    }

    try {
      setSubmittingReview(true);

      const response = await API.post('/reviews', {
        appointmentId: reviewRecord.appointmentId,
        rating,
        comment: reviewComment.trim(),
      });

      const newReview = response.data?.review;

      setReviews((current) => ({
        ...current,
        [reviewRecord.appointmentId]: newReview,
      }));

      // Cập nhật rating bác sĩ trên dữ liệu đang hiển thị.
      const newDoctorRating = response.data?.doctorRating;

      if (typeof newDoctorRating === 'number') {
        setRecords((current) =>
          current.map((record) =>
            record.doctorId === reviewRecord.doctorId
              ? {
                  ...record,
                  doctor: record.doctor
                    ? { ...record.doctor, rating: newDoctorRating }
                    : record.doctor,
                }
              : record,
          ),
        );
      }

      Alert.alert('Thank you!', 'Your review has been submitted successfully.');

      setReviewRecord(null);
      setReviewComment('');
      setRating(5);
    } catch (error: any) {
      console.log('REVIEW ERROR:', error?.response?.data || error.message);

      Alert.alert(
        'Unable to submit review',
        error?.response?.data?.message || 'Please try again.',
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderStars = (value: number, size = 20) => (
    <View style={styles.starDisplay}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons
          key={star}
          name={star <= value ? 'star' : 'star-outline'}
          size={size}
          color={colors.gold}
        />
      ))}
    </View>
  );

  return (
    <PatientLayout
      navigation={navigation}
      title='Medical History'
      subtitle='Review your diagnoses, medical notes and prescriptions'
    >
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size='large' color={colors.primary} />
          <Text style={styles.loadingText}>Loading medical history...</Text>
        </View>
      ) : error ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name='alert-circle-outline'
              size={48}
              color={colors.primary}
            />
          </View>
          <Text style={styles.emptyTitle}>Unable to load history</Text>
          <Text style={styles.emptyText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={loadRecords}>
            <Ionicons name='refresh-outline' size={20} color='#FFFFFF' />
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : records.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name='document-text-outline'
              size={48}
              color={colors.primary}
            />
          </View>
          <Text style={styles.emptyTitle}>No medical history yet</Text>
          <Text style={styles.emptyText}>
            Medical records will appear here after your doctor completes a
            visit.
          </Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => navigation.navigate('Doctors')}
          >
            <Ionicons name='search-outline' size={20} color='#FFFFFF' />
            <Text style={styles.retryText}>Find Doctor</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.summaryBar}>
            <View style={styles.summaryIcon}>
              <Ionicons
                name='medkit-outline'
                size={30}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryValue}>{records.length}</Text>
              <Text style={styles.summaryLabel}>Completed medical records</Text>
            </View>
            <View style={styles.summaryReview}>
              <Ionicons name='star' size={24} color={colors.gold} />
              <Text style={styles.summaryReviewText}>
                {Object.values(reviews).filter(Boolean).length} reviewed
              </Text>
            </View>
          </View>

          <View style={styles.grid}>
            {records.map((record) => {
              const review = reviews[record.appointmentId];

              return (
                <View key={record.id} style={styles.recordCard}>
                  <Pressable onPress={() => setSelectedRecord(record)}>
                    <View style={styles.recordTop}>
                      <View style={styles.doctorAvatar}>
                        <Ionicons
                          name='person'
                          size={34}
                          color={colors.primary}
                        />
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={styles.doctorName}>
                          {record.doctor?.user?.fullName || 'Doctor'}
                        </Text>
                        <Text style={styles.specialty}>
                          {record.doctor?.specialty || '-'}
                        </Text>

                        {(record.doctor?.rating ?? 0) > 0 && (
                          <View style={styles.doctorRatingRow}>
                            <Ionicons
                              name='star'
                              size={15}
                              color={colors.gold}
                            />
                            <Text style={styles.doctorRatingText}>
                              {record.doctor?.rating}
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.completedBadge}>
                        <Text style={styles.completedText}>COMPLETED</Text>
                      </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.metaRow}>
                      <Ionicons
                        name='calendar-outline'
                        size={19}
                        color={colors.primary}
                      />
                      <Text style={styles.metaText}>
                        {record.appointment?.appointmentDate || '-'}
                      </Text>
                    </View>

                    <View style={styles.metaRow}>
                      <Ionicons
                        name='time-outline'
                        size={19}
                        color={colors.primary}
                      />
                      <Text style={styles.metaText}>
                        {record.appointment?.appointmentTime || '-'}
                      </Text>
                    </View>

                    <View style={styles.diagnosisBox}>
                      <Text style={styles.smallLabel}>DIAGNOSIS</Text>
                      <Text style={styles.diagnosisText}>
                        {record.diagnosis}
                      </Text>
                    </View>

                    <View style={styles.viewButton}>
                      <Text style={styles.viewButtonText}>
                        View medical record
                      </Text>
                      <Ionicons
                        name='arrow-forward'
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                  </Pressable>

                  <View style={styles.reviewDivider} />

                  {review ? (
                    <View style={styles.reviewedBox}>
                      <View style={styles.reviewedHeader}>
                        <View>
                          <Text style={styles.reviewedLabel}>YOUR REVIEW</Text>
                          {renderStars(review.rating, 18)}
                        </View>

                        <View style={styles.reviewedBadge}>
                          <Ionicons
                            name='checkmark-circle'
                            size={16}
                            color={colors.success}
                          />
                          <Text style={styles.reviewedBadgeText}>Reviewed</Text>
                        </View>
                      </View>

                      {review.comment ? (
                        <Text style={styles.reviewCommentPreview}>
                          “{review.comment}”
                        </Text>
                      ) : null}
                    </View>
                  ) : (
                    <Pressable
                      style={styles.rateButton}
                      onPress={() => openReviewModal(record)}
                    >
                      <Ionicons name='star-outline' size={20} color='#FFFFFF' />
                      <Text style={styles.rateButtonText}>Rate Doctor</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        </>
      )}

      {/* MEDICAL RECORD MODAL */}

      <Modal
        visible={selectedRecord !== null}
        transparent
        animationType='fade'
        onRequestClose={closeMedicalModal}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modal,
              {
                width:
                  width > 1100
                    ? 950
                    : width > 700
                      ? width * 0.86
                      : width * 0.94,
                height: Math.min(height * 0.9, 860),
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <View style={styles.modalIcon}>
                  <Ionicons
                    name='document-text-outline'
                    size={30}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Medical Record</Text>
                  <Text style={styles.modalSubtitle}>
                    Detailed diagnosis, notes and prescription
                  </Text>
                </View>
              </View>
              <Pressable style={styles.closeButton} onPress={closeMedicalModal}>
                <Ionicons name='close' size={26} color={colors.textSecondary} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator
              nestedScrollEnabled
            >
              {selectedRecord && (
                <>
                  <View style={styles.doctorHeaderCard}>
                    <View style={styles.bigDoctorAvatar}>
                      <Ionicons
                        name='person'
                        size={38}
                        color={colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalDoctorName}>
                        {selectedRecord.doctor?.user?.fullName || 'Doctor'}
                      </Text>
                      <Text style={styles.modalDoctorInfo}>
                        {selectedRecord.doctor?.specialty || '-'}
                        {' • '}
                        {selectedRecord.doctor?.hospital || '-'}
                      </Text>

                      {(selectedRecord.doctor?.rating ?? 0) > 0 && (
                        <View style={styles.modalRatingRow}>
                          <Ionicons name='star' size={17} color={colors.gold} />
                          <Text style={styles.modalRatingText}>
                            {selectedRecord.doctor?.rating}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.dateBox}>
                      <Text style={styles.dateBoxLabel}>VISIT DATE</Text>
                      <Text style={styles.dateBoxValue}>
                        {selectedRecord.appointment?.appointmentDate || '-'}
                      </Text>
                      <Text style={styles.dateBoxTime}>
                        {selectedRecord.appointment?.appointmentTime || ''}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <View style={styles.detailTitleRow}>
                      <Ionicons
                        name='chatbox-ellipses-outline'
                        size={23}
                        color={colors.primary}
                      />
                      <Text style={styles.detailTitle}>Reason for visit</Text>
                    </View>
                    <Text style={styles.detailText}>
                      {selectedRecord.appointment?.reason ||
                        'No reason provided.'}
                    </Text>
                  </View>

                  <View style={styles.detailSection}>
                    <View style={styles.detailTitleRow}>
                      <Ionicons
                        name='pulse-outline'
                        size={23}
                        color={colors.primary}
                      />
                      <Text style={styles.detailTitle}>Symptoms</Text>
                    </View>
                    <Text style={styles.detailText}>
                      {selectedRecord.symptoms || 'No symptoms recorded.'}
                    </Text>
                  </View>

                  <View style={[styles.detailSection, styles.diagnosisSection]}>
                    <View style={styles.detailTitleRow}>
                      <Ionicons
                        name='medkit-outline'
                        size={23}
                        color={colors.primary}
                      />
                      <Text style={styles.detailTitle}>Diagnosis</Text>
                    </View>
                    <Text style={styles.diagnosisLarge}>
                      {selectedRecord.diagnosis}
                    </Text>
                  </View>

                  <View style={styles.detailSection}>
                    <View style={styles.detailTitleRow}>
                      <Ionicons
                        name='document-text-outline'
                        size={23}
                        color={colors.primary}
                      />
                      <Text style={styles.detailTitle}>Medical Notes</Text>
                    </View>
                    <Text style={styles.detailText}>
                      {selectedRecord.note || 'No additional notes.'}
                    </Text>
                  </View>

                  <View style={styles.prescriptionSection}>
                    <View style={styles.prescriptionHeader}>
                      <View style={styles.detailTitleRow}>
                        <Ionicons
                          name='medical-outline'
                          size={23}
                          color={colors.primary}
                        />
                        <Text style={styles.detailTitle}>Prescription</Text>
                      </View>
                      <View style={styles.medicineCount}>
                        <Text style={styles.medicineCountText}>
                          {selectedRecord.prescriptions.length} medicines
                        </Text>
                      </View>
                    </View>

                    {selectedRecord.prescriptions.length === 0 ? (
                      <View style={styles.noMedicineBox}>
                        <Ionicons
                          name='information-circle-outline'
                          size={22}
                          color={colors.textMuted}
                        />
                        <Text style={styles.noMedicine}>
                          No medication was prescribed for this visit.
                        </Text>
                      </View>
                    ) : (
                      selectedRecord.prescriptions.map((medicine, index) => (
                        <View key={medicine.id} style={styles.medicineCard}>
                          <View style={styles.medicineNumber}>
                            <Text style={styles.medicineNumberText}>
                              {index + 1}
                            </Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.medicineName}>
                              {medicine.medicine}
                            </Text>

                            <View style={styles.medicineInfoBox}>
                              <Text style={styles.medicineLabel}>Dosage</Text>
                              <Text style={styles.medicineValue}>
                                {medicine.dosage}
                              </Text>
                            </View>

                            <View style={styles.medicineInfoBox}>
                              <Text style={styles.medicineLabel}>
                                Instructions
                              </Text>
                              <Text style={styles.medicineValue}>
                                {medicine.instruction}
                              </Text>
                            </View>
                          </View>
                        </View>
                      ))
                    )}
                  </View>

                  {reviews[selectedRecord.appointmentId] ? (
                    <View style={styles.modalReviewBox}>
                      <View style={styles.detailTitleRow}>
                        <Ionicons name='star' size={23} color={colors.gold} />
                        <Text style={styles.detailTitle}>Your Review</Text>
                      </View>

                      {renderStars(
                        reviews[selectedRecord.appointmentId]!.rating,
                        24,
                      )}

                      {reviews[selectedRecord.appointmentId]?.comment ? (
                        <Text style={styles.modalReviewComment}>
                          {reviews[selectedRecord.appointmentId]?.comment}
                        </Text>
                      ) : null}
                    </View>
                  ) : (
                    <Pressable
                      style={styles.modalRateButton}
                      onPress={() => openReviewModal(selectedRecord)}
                    >
                      <Ionicons name='star' size={22} color='#FFFFFF' />
                      <Text style={styles.modalRateButtonText}>
                        Rate this doctor
                      </Text>
                    </Pressable>
                  )}

                  <View style={styles.notice}>
                    <Ionicons
                      name='information-circle-outline'
                      size={24}
                      color={colors.warning}
                    />
                    <Text style={styles.noticeText}>
                      Follow the medication instructions provided by your
                      doctor. Contact your healthcare provider if your symptoms
                      worsen.
                    </Text>
                  </View>

                  <Pressable
                    style={styles.modalDoneButton}
                    onPress={closeMedicalModal}
                  >
                    <Ionicons
                      name='checkmark-circle-outline'
                      size={22}
                      color='#FFFFFF'
                    />
                    <Text style={styles.modalDoneText}>Done</Text>
                  </Pressable>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* REVIEW MODAL */}

      <Modal
        visible={reviewRecord !== null}
        transparent
        animationType='fade'
        onRequestClose={closeReviewModal}
      >
        <View style={styles.reviewModalOverlay}>
          <View
            style={[
              styles.reviewModal,
              { width: width > 700 ? 560 : width * 0.92 },
            ]}
          >
            <View style={styles.reviewModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.reviewModalTitle}>Rate Your Doctor</Text>
                <Text style={styles.reviewModalSubtitle}>
                  Share your experience with other patients.
                </Text>
              </View>

              <Pressable style={styles.closeButton} onPress={closeReviewModal}>
                <Ionicons name='close' size={25} color={colors.textSecondary} />
              </Pressable>
            </View>

            {reviewRecord && (
              <ScrollView
                contentContainerStyle={styles.reviewModalContent}
                keyboardShouldPersistTaps='handled'
              >
                <View style={styles.reviewDoctorBox}>
                  <View style={styles.reviewDoctorAvatar}>
                    <Ionicons name='person' size={34} color={colors.primary} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewDoctorName}>
                      {reviewRecord.doctor?.user?.fullName || 'Doctor'}
                    </Text>
                    <Text style={styles.reviewDoctorSpecialty}>
                      {reviewRecord.doctor?.specialty || '-'}
                    </Text>
                    <Text style={styles.reviewDoctorHospital}>
                      {reviewRecord.doctor?.hospital || '-'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.ratingQuestion}>
                  How was your experience?
                </Text>
                <Text style={styles.ratingHint}>
                  Tap a star to select your rating.
                </Text>

                <View style={styles.ratingStars}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Pressable
                      key={star}
                      onPress={() => setRating(star)}
                      style={styles.ratingStarButton}
                    >
                      <Ionicons
                        name={star <= rating ? 'star' : 'star-outline'}
                        size={width < 400 ? 32 : 43}
                        color={colors.gold}
                      />
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.ratingDescription}>
                  {rating === 1
                    ? 'Very poor'
                    : rating === 2
                      ? 'Poor'
                      : rating === 3
                        ? 'Good'
                        : rating === 4
                          ? 'Very good'
                          : 'Excellent'}
                </Text>

                <Text style={styles.reviewLabel}>Your review</Text>

                <TextInput
                  value={reviewComment}
                  onChangeText={setReviewComment}
                  placeholder='Tell us about your experience with this doctor...'
                  placeholderTextColor={colors.textMuted}
                  multiline
                  maxLength={500}
                  style={styles.reviewInput}
                />

                <Text style={styles.characterCount}>
                  {reviewComment.length}/500
                </Text>

                <View style={styles.reviewNotice}>
                  <Ionicons
                    name='information-circle-outline'
                    size={21}
                    color={colors.primary}
                  />
                  <Text style={styles.reviewNoticeText}>
                    You can only submit one review for each completed
                    appointment.
                  </Text>
                </View>

                <View style={styles.reviewActions}>
                  <Pressable
                    style={styles.cancelReviewButton}
                    onPress={closeReviewModal}
                    disabled={submittingReview}
                  >
                    <Text style={styles.cancelReviewText}>Cancel</Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.submitReviewButton,
                      submittingReview && styles.submitReviewDisabled,
                    ]}
                    onPress={submitReview}
                    disabled={submittingReview}
                  >
                    {submittingReview ? (
                      <ActivityIndicator color='#FFFFFF' />
                    ) : (
                      <>
                        <Ionicons
                          name='send-outline'
                          size={20}
                          color='#FFFFFF'
                        />
                        <Text style={styles.submitReviewText}>
                          Submit Review
                        </Text>
                      </>
                    )}
                  </Pressable>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </PatientLayout>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    center: { minHeight: 350, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 12, color: colors.textMuted, fontSize: 14 },

    summaryBar: {
      minHeight: 95,
      padding: 18,
      borderRadius: 18,
      backgroundColor: colors.primarySoft,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 13,
      marginBottom: 18,
      flexWrap: 'wrap',
    },
    summaryIcon: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    summaryValue: { color: colors.text, fontSize: 26, fontWeight: '800' },
    summaryLabel: { color: colors.textMuted, fontSize: 14, marginTop: 3 },
    summaryReview: {
      minHeight: 42,
      paddingHorizontal: 13,
      borderRadius: 12,
      backgroundColor: colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    summaryReviewText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '700',
    },

    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
    recordCard: {
      flexGrow: 1,
      flexBasis: 330,
      maxWidth: 540,
      backgroundColor: colors.surface,
      borderRadius: 19,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 5 },
      elevation: 2,
    },
    recordTop: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 5,
    },
    doctorAvatar: {
      width: 54,
      height: 54,
      borderRadius: 17,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    doctorName: { color: colors.text, fontSize: 17, fontWeight: '800' },
    specialty: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '700',
      marginTop: 4,
    },
    doctorRatingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 5,
    },
    doctorRatingText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '700',
    },
    completedBadge: {
      backgroundColor: colors.successSoft,
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 10,
    },
    completedText: { color: colors.success, fontSize: 11, fontWeight: '800' },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: 15 },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 9,
    },
    metaText: { color: colors.textMuted, fontSize: 14 },
    diagnosisBox: {
      marginTop: 10,
      padding: 13,
      borderRadius: 13,
      backgroundColor: colors.surfaceSecondary,
    },
    smallLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '800' },
    diagnosisText: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '700',
      marginTop: 6,
      lineHeight: 22,
    },

    viewButton: {
      marginTop: 16,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    viewButtonText: { color: colors.primary, fontSize: 14, fontWeight: '800' },
    reviewDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 15,
    },
    rateButton: {
      minHeight: 44,
      borderRadius: 13,
      backgroundColor: '#0756B8',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    rateButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
    reviewedBox: {
      backgroundColor: colors.warningSoft,
      borderRadius: 14,
      padding: 13,
    },
    reviewedHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    reviewedLabel: {
      color: colors.warning,
      fontSize: 12,
      fontWeight: '800',
      marginBottom: 6,
    },
    reviewedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: colors.successSoft,
    },
    reviewedBadgeText: {
      color: colors.success,
      fontSize: 12,
      fontWeight: '800',
    },
    reviewCommentPreview: {
      color: colors.warning,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 10,
      fontStyle: 'italic',
    },
    starDisplay: { flexDirection: 'row', gap: 3 },

    emptyCard: {
      minHeight: 350,
      padding: 25,
      backgroundColor: colors.surface,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    emptyIcon: {
      width: 80,
      height: 80,
      borderRadius: 24,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
      marginTop: 19,
    },
    emptyText: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 22,
      textAlign: 'center',
      maxWidth: 390,
      marginTop: 8,
    },
    retryButton: {
      minHeight: 44,
      borderRadius: 13,
      paddingHorizontal: 20,
      backgroundColor: '#0756B8',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 20,
    },
    retryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },

    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(18,33,47,0.60)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
    },
    modal: {
      backgroundColor: colors.background,
      borderRadius: 21,
      overflow: 'hidden',
      shadowColor: colors.shadow,
      shadowOpacity: 0.25,
      shadowRadius: 30,
      shadowOffset: { width: 0, height: 15 },
      elevation: 15,
    },
    modalHeader: {
      minHeight: 76,
      paddingHorizontal: 18,
      paddingVertical: 13,
      backgroundColor: colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      flex: 1,
    },
    modalIcon: {
      width: 48,
      height: 48,
      borderRadius: 15,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalTitle: { color: colors.text, fontSize: 22, fontWeight: '800' },
    modalSubtitle: { color: colors.textMuted, fontSize: 13, marginTop: 3 },
    closeButton: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 10,
    },
    modalScroll: { flex: 1 },
    modalScrollContent: { padding: 17, paddingBottom: 28 },
    doctorHeaderCard: {
      backgroundColor: colors.primarySoft,
      borderRadius: 17,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 12,
      marginBottom: 14,
    },
    bigDoctorAvatar: {
      width: 60,
      height: 60,
      borderRadius: 18,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalDoctorName: { color: colors.text, fontSize: 19, fontWeight: '800' },
    modalDoctorInfo: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 5,
    },
    modalRatingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 6,
    },
    modalRatingText: {
      color: colors.textSecondary,
      fontWeight: '800',
      fontSize: 14,
    },
    dateBox: {
      backgroundColor: colors.surface,
      borderRadius: 13,
      paddingHorizontal: 13,
      paddingVertical: 10,
      alignItems: 'flex-end',
      minWidth: 110,
    },
    dateBoxLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '800' },
    dateBoxValue: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '800',
      marginTop: 4,
    },
    dateBoxTime: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
      marginTop: 3,
    },
    detailSection: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 17,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    diagnosisSection: {
      borderColor: colors.border,
      backgroundColor: colors.surfaceSecondary,
    },
    detailTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    detailTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
    detailText: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 23,
      marginTop: 12,
    },
    diagnosisLarge: {
      color: colors.text,
      fontSize: 17,
      lineHeight: 25,
      fontWeight: '700',
      marginTop: 12,
    },
    prescriptionSection: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 17,
      marginBottom: 13,
      borderWidth: 1,
      borderColor: colors.border,
    },
    prescriptionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
      flexWrap: 'wrap',
      gap: 8,
    },
    medicineCount: {
      backgroundColor: colors.primarySoft,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
    },
    medicineCountText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '800',
    },
    medicineCard: {
      padding: 14,
      borderRadius: 14,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      gap: 11,
      marginBottom: 10,
    },
    medicineNumber: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    medicineNumberText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '800',
    },
    medicineName: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '800',
      marginBottom: 8,
    },
    medicineInfoBox: {
      marginTop: 6,
      padding: 10,
      borderRadius: 10,
      backgroundColor: colors.surface,
    },
    medicineLabel: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '700',
      marginBottom: 3,
    },
    medicineValue: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 21,
      fontWeight: '600',
    },
    noMedicineBox: {
      minHeight: 58,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      paddingHorizontal: 13,
    },
    noMedicine: { color: colors.textMuted, fontSize: 14, flex: 1 },
    modalReviewBox: {
      backgroundColor: colors.warningSoft,
      borderRadius: 16,
      padding: 17,
      marginBottom: 13,
      borderWidth: 1,
      borderColor: colors.warning,
    },
    modalReviewComment: {
      color: colors.warning,
      fontSize: 14,
      lineHeight: 23,
      marginTop: 12,
    },
    modalRateButton: {
      minHeight: 46,
      borderRadius: 14,
      backgroundColor: '#0756B8',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginBottom: 14,
    },
    modalRateButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
    notice: {
      padding: 13,
      borderRadius: 13,
      backgroundColor: colors.warningSoft,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 9,
      marginBottom: 15,
    },
    noticeText: {
      flex: 1,
      color: colors.warning,
      fontSize: 13,
      lineHeight: 21,
    },
    modalDoneButton: {
      minHeight: 46,
      borderRadius: 14,
      backgroundColor: '#0756B8',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    modalDoneText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },

    reviewModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(18,33,47,0.65)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
    },
    reviewModal: {
      maxHeight: '90%',
      backgroundColor: colors.surface,
      borderRadius: 21,
      overflow: 'hidden',
      shadowColor: colors.shadow,
      shadowOpacity: 0.25,
      shadowRadius: 30,
      shadowOffset: { width: 0, height: 14 },
      elevation: 15,
    },
    reviewModalHeader: {
      paddingHorizontal: 19,
      paddingVertical: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    reviewModalTitle: { color: colors.text, fontSize: 22, fontWeight: '800' },
    reviewModalSubtitle: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 4,
    },
    reviewModalContent: { padding: 19, paddingBottom: 24 },
    reviewDoctorBox: {
      minHeight: 85,
      backgroundColor: colors.primarySoft,
      borderRadius: 17,
      padding: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    reviewDoctorAvatar: {
      width: 54,
      height: 54,
      borderRadius: 17,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    reviewDoctorName: { color: colors.text, fontSize: 17, fontWeight: '800' },
    reviewDoctorSpecialty: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '700',
      marginTop: 4,
    },
    reviewDoctorHospital: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 3,
    },
    ratingQuestion: {
      textAlign: 'center',
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
      marginTop: 22,
    },
    ratingHint: {
      textAlign: 'center',
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 5,
    },
    ratingStars: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 17,
      gap: 5,
    },
    ratingStarButton: { padding: 3 },
    ratingDescription: {
      textAlign: 'center',
      color: colors.warning,
      fontSize: 15,
      fontWeight: '800',
      marginTop: 9,
    },
    reviewLabel: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '800',
      marginTop: 21,
      marginBottom: 8,
    },
    reviewInput: {
      minHeight: 110,
      maxHeight: 190,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      padding: 13,
      textAlignVertical: 'top',
      backgroundColor: colors.surfaceSecondary,
      color: colors.text,
      fontSize: 14,
      lineHeight: 22,
      outlineStyle: 'none' as any,
    },
    characterCount: {
      textAlign: 'right',
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 5,
    },
    reviewNotice: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      backgroundColor: colors.primarySoft,
      padding: 12,
      borderRadius: 12,
      marginTop: 13,
    },
    reviewNoticeText: {
      flex: 1,
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 19,
    },
    reviewActions: { flexDirection: 'row', gap: 10, marginTop: 18 },
    cancelReviewButton: {
      height: 46,
      flex: 1,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    cancelReviewText: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: '800',
    },
    submitReviewButton: {
      height: 46,
      flex: 2,
      borderRadius: 13,
      backgroundColor: '#0756B8',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    submitReviewDisabled: { opacity: 0.6 },
    submitReviewText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  });
