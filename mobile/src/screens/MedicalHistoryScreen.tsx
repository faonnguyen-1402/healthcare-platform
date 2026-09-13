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
    if (submittingReview) {
      return;
    }

    setReviewRecord(null);

    setRating(5);

    setReviewComment('');
  };

  const submitReview = async () => {
    if (!reviewRecord) {
      return;
    }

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

      /*
       * Cập nhật rating bác sĩ
       * trên dữ liệu đang hiển thị.
       */

      const newDoctorRating = response.data?.doctorRating;

      if (typeof newDoctorRating === 'number') {
        setRecords((current) =>
          current.map((record) =>
            record.doctorId === reviewRecord.doctorId
              ? {
                  ...record,

                  doctor: record.doctor
                    ? {
                        ...record.doctor,

                        rating: newDoctorRating,
                      }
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

  const renderStars = (value: number, size = 20) => {
    return (
      <View style={styles.starDisplay}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= value ? 'star' : 'star-outline'}
            size={size}
            color='#F5B82E'
          />
        ))}
      </View>
    );
  };

  return (
    <PatientLayout
      navigation={navigation}
      title='Medical History'
      subtitle='Review your diagnoses, medical notes and prescriptions'
    >
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size='large' color='#0087E8' />

          <Text style={styles.loadingText}>Loading medical history...</Text>
        </View>
      ) : error ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name='alert-circle-outline' size={48} color='#0087E8' />
          </View>

          <Text style={styles.emptyTitle}>Unable to load history</Text>

          <Text style={styles.emptyText}>{error}</Text>

          <Pressable style={styles.retryButton} onPress={loadRecords}>
            <Ionicons name='refresh-outline' size={20} color='#fff' />

            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : records.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name='document-text-outline' size={48} color='#0087E8' />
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
            <Ionicons name='search-outline' size={20} color='#fff' />

            <Text style={styles.retryText}>Find Doctor</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.summaryBar}>
            <View style={styles.summaryIcon}>
              <Ionicons name='medkit-outline' size={30} color='#0087E8' />
            </View>

            <View
              style={{
                flex: 1,
              }}
            >
              <Text style={styles.summaryValue}>{records.length}</Text>

              <Text style={styles.summaryLabel}>Completed medical records</Text>
            </View>

            <View style={styles.summaryReview}>
              <Ionicons name='star' size={24} color='#F5B82E' />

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
                        <Ionicons name='person' size={34} color='#0087E8' />
                      </View>

                      <View
                        style={{
                          flex: 1,
                        }}
                      >
                        <Text style={styles.doctorName}>
                          {record.doctor?.user?.fullName || 'Doctor'}
                        </Text>

                        <Text style={styles.specialty}>
                          {record.doctor?.specialty || '-'}
                        </Text>

                        {record.doctor?.rating > 0 && (
                          <View style={styles.doctorRatingRow}>
                            <Ionicons name='star' size={15} color='#F5B82E' />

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
                        color='#0087E8'
                      />

                      <Text style={styles.metaText}>
                        {record.appointment?.appointmentDate || '-'}
                      </Text>
                    </View>

                    <View style={styles.metaRow}>
                      <Ionicons name='time-outline' size={19} color='#0087E8' />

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
                        color='#0087E8'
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
                            color='#168B61'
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

      {/* =================================
          MEDICAL RECORD MODAL
      ================================= */}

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

                height: Math.min(
                  height * 0.9,

                  860,
                ),
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <View style={styles.modalIcon}>
                  <Ionicons
                    name='document-text-outline'
                    size={30}
                    color='#0087E8'
                  />
                </View>

                <View>
                  <Text style={styles.modalTitle}>Medical Record</Text>

                  <Text style={styles.modalSubtitle}>
                    Detailed diagnosis, notes and prescription
                  </Text>
                </View>
              </View>

              <Pressable style={styles.closeButton} onPress={closeMedicalModal}>
                <Ionicons name='close' size={26} color='#65727D' />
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
                      <Ionicons name='person' size={38} color='#0087E8' />
                    </View>

                    <View
                      style={{
                        flex: 1,
                      }}
                    >
                      <Text style={styles.modalDoctorName}>
                        {selectedRecord.doctor?.user?.fullName || 'Doctor'}
                      </Text>

                      <Text style={styles.modalDoctorInfo}>
                        {selectedRecord.doctor?.specialty || '-'}
                        {' • '}
                        {selectedRecord.doctor?.hospital || '-'}
                      </Text>

                      {selectedRecord.doctor?.rating > 0 && (
                        <View style={styles.modalRatingRow}>
                          <Ionicons name='star' size={17} color='#F5B82E' />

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
                        color='#0087E8'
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
                        color='#0087E8'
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
                        color='#0087E8'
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
                        color='#0087E8'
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
                          color='#0087E8'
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
                          color='#7B8792'
                        />

                        <Text style={styles.noMedicine}>
                          No medication was prescribed for this visit.
                        </Text>
                      </View>
                    ) : (
                      selectedRecord.prescriptions.map(
                        (
                          medicine,

                          index,
                        ) => (
                          <View key={medicine.id} style={styles.medicineCard}>
                            <View style={styles.medicineNumber}>
                              <Text style={styles.medicineNumberText}>
                                {index + 1}
                              </Text>
                            </View>

                            <View
                              style={{
                                flex: 1,
                              }}
                            >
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
                        ),
                      )
                    )}
                  </View>

                  {reviews[selectedRecord.appointmentId] ? (
                    <View style={styles.modalReviewBox}>
                      <View style={styles.detailTitleRow}>
                        <Ionicons name='star' size={23} color='#F5B82E' />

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
                      color='#8E6C00'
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

      {/* =================================
          REVIEW MODAL
      ================================= */}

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

              {
                width: width > 700 ? 560 : width * 0.92,
              },
            ]}
          >
            <View style={styles.reviewModalHeader}>
              <View>
                <Text style={styles.reviewModalTitle}>Rate Your Doctor</Text>

                <Text style={styles.reviewModalSubtitle}>
                  Share your experience with other patients.
                </Text>
              </View>

              <Pressable style={styles.closeButton} onPress={closeReviewModal}>
                <Ionicons name='close' size={25} color='#65727D' />
              </Pressable>
            </View>

            {reviewRecord && (
              <ScrollView
                contentContainerStyle={styles.reviewModalContent}
                keyboardShouldPersistTaps='handled'
              >
                <View style={styles.reviewDoctorBox}>
                  <View style={styles.reviewDoctorAvatar}>
                    <Ionicons name='person' size={34} color='#0087E8' />
                  </View>

                  <View
                    style={{
                      flex: 1,
                    }}
                  >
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
                        size={43}
                        color='#F5B82E'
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
                  placeholderTextColor='#A0A9B1'
                  multiline
                  maxLength={500}
                  style={styles.reviewInput}
                />

                <Text style={styles.characterCount}>
                  {reviewComment.length}
                  /500
                </Text>

                <View style={styles.reviewNotice}>
                  <Ionicons
                    name='information-circle-outline'
                    size={21}
                    color='#0087E8'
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

const styles = StyleSheet.create({
  center: {
    minHeight: 420,

    justifyContent: 'center',

    alignItems: 'center',
  },

  loadingText: {
    marginTop: 12,

    color: '#7E8A95',

    fontSize: 16,
  },

  summaryBar: {
    minHeight: 110,

    padding: 22,

    borderRadius: 23,

    backgroundColor: '#EAF6FF',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 15,

    marginBottom: 22,
  },

  summaryIcon: {
    width: 62,

    height: 62,

    borderRadius: 19,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  summaryValue: {
    color: '#202D38',

    fontSize: 30,

    fontWeight: '800',
  },

  summaryLabel: {
    color: '#75838F',

    fontSize: 15,

    marginTop: 3,
  },

  summaryReview: {
    minHeight: 46,

    paddingHorizontal: 15,

    borderRadius: 15,

    backgroundColor: '#FFFFFF',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 7,
  },

  summaryReviewText: {
    color: '#53616D',

    fontSize: 14,

    fontWeight: '700',
  },

  grid: {
    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: 18,
  },

  recordCard: {
    flexGrow: 1,

    flexBasis: 360,

    maxWidth: 540,

    backgroundColor: '#FFFFFF',

    borderRadius: 24,

    padding: 22,

    shadowColor: '#17283A',

    shadowOpacity: 0.06,

    shadowRadius: 12,

    shadowOffset: {
      width: 0,

      height: 5,
    },

    elevation: 2,
  },

  recordTop: {
    flexDirection: 'row',

    alignItems: 'center',
  },

  doctorAvatar: {
    width: 62,

    height: 62,

    borderRadius: 20,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: 14,
  },

  doctorName: {
    color: '#202D38',

    fontSize: 19,

    fontWeight: '800',
  },

  specialty: {
    color: '#0087E8',

    fontSize: 15,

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
    color: '#66737E',

    fontSize: 13,

    fontWeight: '700',
  },

  completedBadge: {
    backgroundColor: '#EAF8F1',

    paddingHorizontal: 11,

    paddingVertical: 7,

    borderRadius: 12,
  },

  completedText: {
    color: '#178B61',

    fontSize: 11,

    fontWeight: '800',
  },

  divider: {
    height: 1,

    backgroundColor: '#EEF1F3',

    marginVertical: 18,
  },

  metaRow: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 8,

    marginBottom: 10,
  },

  metaText: {
    color: '#73818D',

    fontSize: 15,
  },

  diagnosisBox: {
    marginTop: 10,

    padding: 16,

    borderRadius: 16,

    backgroundColor: '#F5FAFE',
  },

  smallLabel: {
    color: '#8D99A3',

    fontSize: 11,

    fontWeight: '800',
  },

  diagnosisText: {
    color: '#27343F',

    fontSize: 17,

    fontWeight: '700',

    marginTop: 6,

    lineHeight: 24,
  },

  viewButton: {
    marginTop: 20,

    paddingTop: 17,

    borderTopWidth: 1,

    borderTopColor: '#EEF1F3',

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',
  },

  viewButtonText: {
    color: '#0087E8',

    fontSize: 15,

    fontWeight: '800',
  },

  reviewDivider: {
    height: 1,

    backgroundColor: '#EEF1F3',

    marginVertical: 18,
  },

  rateButton: {
    minHeight: 50,

    borderRadius: 25,

    backgroundColor: '#0087E8',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 8,
  },

  rateButtonText: {
    color: '#FFFFFF',

    fontSize: 15,

    fontWeight: '800',
  },

  reviewedBox: {
    backgroundColor: '#FFF9E8',

    borderRadius: 16,

    padding: 15,
  },

  reviewedHeader: {
    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',
  },

  reviewedLabel: {
    color: '#846400',

    fontSize: 10,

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

    backgroundColor: '#EAF8F1',
  },

  reviewedBadgeText: {
    color: '#168B61',

    fontSize: 10,

    fontWeight: '800',
  },

  reviewCommentPreview: {
    color: '#60583C',

    fontSize: 14,

    lineHeight: 21,

    marginTop: 10,

    fontStyle: 'italic',
  },

  starDisplay: {
    flexDirection: 'row',

    gap: 3,
  },

  emptyCard: {
    minHeight: 430,

    padding: 32,

    backgroundColor: '#FFFFFF',

    borderRadius: 26,

    alignItems: 'center',

    justifyContent: 'center',
  },

  emptyIcon: {
    width: 94,

    height: 94,

    borderRadius: 30,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  emptyTitle: {
    color: '#25323E',

    fontSize: 22,

    fontWeight: '800',

    marginTop: 19,
  },

  emptyText: {
    color: '#84909B',

    fontSize: 15,

    lineHeight: 23,

    textAlign: 'center',

    maxWidth: 390,

    marginTop: 8,
  },

  retryButton: {
    minHeight: 50,

    borderRadius: 25,

    paddingHorizontal: 22,

    backgroundColor: '#0087E8',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 8,

    marginTop: 22,
  },

  retryText: {
    color: '#FFFFFF',

    fontSize: 15,

    fontWeight: '800',
  },

  /*
   * MEDICAL RECORD MODAL
   */

  modalOverlay: {
    flex: 1,

    backgroundColor: 'rgba(18,33,47,0.60)',

    alignItems: 'center',

    justifyContent: 'center',

    padding: 18,
  },

  modal: {
    backgroundColor: '#F5F8FB',

    borderRadius: 28,

    overflow: 'hidden',

    shadowColor: '#000',

    shadowOpacity: 0.25,

    shadowRadius: 30,

    shadowOffset: {
      width: 0,

      height: 15,
    },

    elevation: 15,
  },

  modalHeader: {
    minHeight: 88,

    paddingHorizontal: 24,

    paddingVertical: 16,

    backgroundColor: '#FFFFFF',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    borderBottomWidth: 1,

    borderBottomColor: '#E6ECF0',
  },

  modalHeaderLeft: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 13,

    flex: 1,
  },

  modalIcon: {
    width: 54,

    height: 54,

    borderRadius: 17,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  modalTitle: {
    color: '#1F2C37',

    fontSize: 24,

    fontWeight: '800',
  },

  modalSubtitle: {
    color: '#8E99A3',

    fontSize: 13,

    marginTop: 3,
  },

  closeButton: {
    width: 48,

    height: 48,

    borderRadius: 15,

    backgroundColor: '#F0F3F5',

    alignItems: 'center',

    justifyContent: 'center',

    marginLeft: 12,
  },

  modalScroll: {
    flex: 1,
  },

  modalScrollContent: {
    padding: 22,

    paddingBottom: 35,
  },

  doctorHeaderCard: {
    backgroundColor: '#EAF6FF',

    borderRadius: 21,

    padding: 19,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 14,

    marginBottom: 16,
  },

  bigDoctorAvatar: {
    width: 68,

    height: 68,

    borderRadius: 21,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  modalDoctorName: {
    color: '#202D38',

    fontSize: 21,

    fontWeight: '800',
  },

  modalDoctorInfo: {
    color: '#657581',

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
    color: '#5D6A75',

    fontWeight: '800',

    fontSize: 14,
  },

  dateBox: {
    backgroundColor: '#FFFFFF',

    borderRadius: 15,

    paddingHorizontal: 15,

    paddingVertical: 11,

    alignItems: 'flex-end',

    minWidth: 120,
  },

  dateBoxLabel: {
    color: '#9AA4AD',

    fontSize: 9,

    fontWeight: '800',
  },

  dateBoxValue: {
    color: '#35424D',

    fontSize: 14,

    fontWeight: '800',

    marginTop: 4,
  },

  dateBoxTime: {
    color: '#0087E8',

    fontSize: 13,

    fontWeight: '700',

    marginTop: 3,
  },

  detailSection: {
    backgroundColor: '#FFFFFF',

    borderRadius: 20,

    padding: 20,

    marginBottom: 14,

    borderWidth: 1,

    borderColor: '#EBEFF2',
  },

  diagnosisSection: {
    borderColor: '#CBE6F8',

    backgroundColor: '#FBFDFF',
  },

  detailTitleRow: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 9,
  },

  detailTitle: {
    color: '#27343F',

    fontSize: 18,

    fontWeight: '800',
  },

  detailText: {
    color: '#596976',

    fontSize: 16,

    lineHeight: 26,

    marginTop: 14,
  },

  diagnosisLarge: {
    color: '#20303D',

    fontSize: 19,

    lineHeight: 28,

    fontWeight: '700',

    marginTop: 14,
  },

  prescriptionSection: {
    backgroundColor: '#FFFFFF',

    borderRadius: 20,

    padding: 20,

    marginBottom: 15,

    borderWidth: 1,

    borderColor: '#EBEFF2',
  },

  prescriptionHeader: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: 17,
  },

  medicineCount: {
    backgroundColor: '#EAF6FF',

    paddingHorizontal: 11,

    paddingVertical: 7,

    borderRadius: 11,
  },

  medicineCountText: {
    color: '#0087E8',

    fontSize: 12,

    fontWeight: '800',
  },

  medicineCard: {
    padding: 17,

    borderRadius: 17,

    backgroundColor: '#FAFCFD',

    borderWidth: 1,

    borderColor: '#E1E8ED',

    flexDirection: 'row',

    gap: 13,

    marginBottom: 12,
  },

  medicineNumber: {
    width: 40,

    height: 40,

    borderRadius: 13,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  medicineNumberText: {
    color: '#0087E8',

    fontSize: 15,

    fontWeight: '800',
  },

  medicineName: {
    color: '#26333E',

    fontSize: 18,

    fontWeight: '800',

    marginBottom: 10,
  },

  medicineInfoBox: {
    marginTop: 7,

    padding: 10,

    borderRadius: 11,

    backgroundColor: '#FFFFFF',
  },

  medicineLabel: {
    color: '#8B97A2',

    fontSize: 12,

    fontWeight: '700',

    marginBottom: 3,
  },

  medicineValue: {
    color: '#44535F',

    fontSize: 15,

    lineHeight: 22,

    fontWeight: '600',
  },

  noMedicineBox: {
    minHeight: 65,

    borderRadius: 14,

    backgroundColor: '#F5F7F8',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 9,

    paddingHorizontal: 15,
  },

  noMedicine: {
    color: '#7B8792',

    fontSize: 14,
  },

  modalReviewBox: {
    backgroundColor: '#FFF9E8',

    borderRadius: 20,

    padding: 20,

    marginBottom: 15,

    borderWidth: 1,

    borderColor: '#F7E7A8',
  },

  modalReviewComment: {
    color: '#61583E',

    fontSize: 15,

    lineHeight: 23,

    marginTop: 12,
  },

  modalRateButton: {
    minHeight: 55,

    borderRadius: 27,

    backgroundColor: '#F2B632',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 8,

    marginBottom: 16,
  },

  modalRateButtonText: {
    color: '#FFFFFF',

    fontSize: 16,

    fontWeight: '800',
  },

  notice: {
    padding: 16,

    borderRadius: 16,

    backgroundColor: '#FFF8DF',

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: 10,

    marginBottom: 18,
  },

  noticeText: {
    flex: 1,

    color: '#735A00',

    fontSize: 14,

    lineHeight: 21,
  },

  modalDoneButton: {
    minHeight: 54,

    borderRadius: 27,

    backgroundColor: '#0087E8',

    alignItems: 'center',

    justifyContent: 'center',

    flexDirection: 'row',

    gap: 8,
  },

  modalDoneText: {
    color: '#FFFFFF',

    fontWeight: '800',

    fontSize: 16,
  },

  /*
   * REVIEW MODAL
   */

  reviewModalOverlay: {
    flex: 1,

    backgroundColor: 'rgba(18,33,47,0.65)',

    alignItems: 'center',

    justifyContent: 'center',

    padding: 20,
  },

  reviewModal: {
    maxHeight: '90%',

    backgroundColor: '#FFFFFF',

    borderRadius: 28,

    overflow: 'hidden',

    shadowColor: '#000',

    shadowOpacity: 0.25,

    shadowRadius: 30,

    shadowOffset: {
      width: 0,

      height: 14,
    },

    elevation: 15,
  },

  reviewModalHeader: {
    paddingHorizontal: 24,

    paddingVertical: 20,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    borderBottomWidth: 1,

    borderBottomColor: '#EDF1F3',
  },

  reviewModalTitle: {
    color: '#1D2A35',

    fontSize: 25,

    fontWeight: '800',
  },

  reviewModalSubtitle: {
    color: '#8A96A0',

    fontSize: 13,

    marginTop: 4,
  },

  reviewModalContent: {
    padding: 24,

    paddingBottom: 30,
  },

  reviewDoctorBox: {
    minHeight: 95,

    backgroundColor: '#EAF6FF',

    borderRadius: 20,

    padding: 17,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 13,
  },

  reviewDoctorAvatar: {
    width: 64,

    height: 64,

    borderRadius: 20,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  reviewDoctorName: {
    color: '#23313C',

    fontSize: 19,

    fontWeight: '800',
  },

  reviewDoctorSpecialty: {
    color: '#0087E8',

    fontSize: 14,

    fontWeight: '700',

    marginTop: 4,
  },

  reviewDoctorHospital: {
    color: '#76838E',

    fontSize: 12,

    marginTop: 3,
  },

  ratingQuestion: {
    textAlign: 'center',

    color: '#26343F',

    fontSize: 22,

    fontWeight: '800',

    marginTop: 28,
  },

  ratingHint: {
    textAlign: 'center',

    color: '#8A96A0',

    fontSize: 13,

    marginTop: 5,
  },

  ratingStars: {
    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    marginTop: 20,

    gap: 6,
  },

  ratingStarButton: {
    padding: 3,
  },

  ratingDescription: {
    textAlign: 'center',

    color: '#B17E00',

    fontSize: 15,

    fontWeight: '800',

    marginTop: 9,
  },

  reviewLabel: {
    color: '#35424D',

    fontSize: 15,

    fontWeight: '800',

    marginTop: 26,

    marginBottom: 8,
  },

  reviewInput: {
    minHeight: 125,

    maxHeight: 190,

    borderWidth: 1,

    borderColor: '#DDE4E9',

    borderRadius: 16,

    padding: 14,

    textAlignVertical: 'top',

    backgroundColor: '#FAFCFD',

    color: '#35424D',

    fontSize: 15,

    lineHeight: 22,

    outlineStyle: 'none' as any,
  },

  characterCount: {
    textAlign: 'right',

    color: '#9AA4AD',

    fontSize: 11,

    marginTop: 5,
  },

  reviewNotice: {
    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: 8,

    backgroundColor: '#F0F8FE',

    padding: 13,

    borderRadius: 14,

    marginTop: 15,
  },

  reviewNoticeText: {
    flex: 1,

    color: '#60707D',

    fontSize: 12,

    lineHeight: 19,
  },

  reviewActions: {
    flexDirection: 'row',

    gap: 11,

    marginTop: 22,
  },

  cancelReviewButton: {
    height: 52,

    flex: 1,

    borderRadius: 26,

    borderWidth: 1,

    borderColor: '#DDE4E9',

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: '#FFFFFF',
  },

  cancelReviewText: {
    color: '#65727D',

    fontSize: 14,

    fontWeight: '800',
  },

  submitReviewButton: {
    height: 52,

    flex: 2,

    borderRadius: 26,

    backgroundColor: '#0087E8',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 8,
  },

  submitReviewDisabled: {
    opacity: 0.6,
  },

  submitReviewText: {
    color: '#FFFFFF',

    fontSize: 14,

    fontWeight: '800',
  },
});
