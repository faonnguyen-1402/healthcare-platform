'use client';

import { CSSProperties, useState } from 'react';

import {
  Activity,
  FileText,
  Plus,
  Save,
  Stethoscope,
  Trash2,
  UserRound,
  X,
  Pill,
  CalendarDays,
  Clock3,
} from 'lucide-react';

import API from '@/lib/api';

interface PrescriptionItem {
  medicine: string;
  dosage: string;
  instruction: string;
}

interface MedicalRecordModalProps {
  appointment: any;

  onClose: () => void;

  onSaved: () => void;
}

export default function MedicalRecordModal({
  appointment,
  onClose,
  onSaved,
}: MedicalRecordModalProps) {
  const [symptoms, setSymptoms] = useState('');

  const [diagnosis, setDiagnosis] = useState('');

  const [note, setNote] = useState('');

  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([
    {
      medicine: '',
      dosage: '',
      instruction: '',
    },
  ]);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const addMedicine = () => {
    setPrescriptions((current) => [
      ...current,

      {
        medicine: '',
        dosage: '',
        instruction: '',
      },
    ]);
  };

  const removeMedicine = (index: number) => {
    setPrescriptions((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const updateMedicine = (
    index: number,

    field: 'medicine' | 'dosage' | 'instruction',

    value: string,
  ) => {
    setPrescriptions((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };

  const saveMedicalRecord = async () => {
    if (!diagnosis.trim()) {
      setError('Please enter the diagnosis.');

      return;
    }

    const medicines = prescriptions.filter((item) => item.medicine.trim());

    for (const item of medicines) {
      if (!item.dosage.trim() || !item.instruction.trim()) {
        setError('Please enter dosage and instruction for every medicine.');

        return;
      }
    }

    try {
      setSaving(true);

      setError('');

      await API.post('/medical-records', {
        appointmentId: appointment.id,

        symptoms: symptoms.trim(),

        diagnosis: diagnosis.trim(),

        note: note.trim(),

        prescriptions: medicines.map((item) => ({
          medicine: item.medicine.trim(),

          dosage: item.dosage.trim(),

          instruction: item.instruction.trim(),
        })),
      });

      alert(
        'Medical record saved successfully. The appointment is now completed.',
      );

      onSaved();

      onClose();
    } catch (error: any) {
      console.log('MEDICAL RECORD ERROR:', error);

      setError(
        error?.response?.data?.message || 'Unable to save medical record.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* HEADER */}

        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.headerIcon}>
              <Stethoscope size={28} color='#0087E8' />
            </div>

            <div>
              <h2 style={styles.title}>Medical Record</h2>

              <p style={styles.subtitle}>
                Record diagnosis, notes and prescriptions
              </p>
            </div>
          </div>

          <button style={styles.closeButton} onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        {/* PATIENT INFORMATION */}

        <div style={styles.patientCard}>
          <div style={styles.patientAvatar}>
            <UserRound size={30} color='#0087E8' />
          </div>

          <div style={styles.patientMain}>
            <span style={styles.smallLabel}>PATIENT</span>

            <strong style={styles.patientName}>
              {appointment?.patient?.fullName || 'Patient'}
            </strong>

            <span style={styles.patientContact}>
              {appointment?.patient?.phone ||
                appointment?.patient?.email ||
                'No contact information'}
            </span>
          </div>

          <div style={styles.appointmentInfo}>
            <div style={styles.appointmentInfoItem}>
              <CalendarDays size={17} color='#0087E8' />

              <span>
                {appointment?.appointmentDate ||
                  appointment?.schedule?.date ||
                  '-'}
              </span>
            </div>

            <div style={styles.appointmentInfoItem}>
              <Clock3 size={17} color='#0087E8' />

              <span>
                {appointment?.appointmentTime ||
                  appointment?.schedule?.time ||
                  '-'}
              </span>
            </div>
          </div>
        </div>

        {/* ORIGINAL REASON */}

        <div style={styles.reasonBox}>
          <FileText size={19} color='#8A6A00' />

          <div>
            <span style={styles.reasonLabel}>Reason for visit</span>

            <strong style={styles.reasonText}>
              {appointment?.reason || 'No reason provided'}
            </strong>
          </div>
        </div>

        {/* SCROLL AREA */}

        <div style={styles.scrollArea}>
          {/* SYMPTOMS */}

          <section style={styles.section}>
            <div style={styles.sectionHeading}>
              <div style={styles.sectionIcon}>
                <Activity size={20} color='#0087E8' />
              </div>

              <div>
                <h3 style={styles.sectionTitle}>Symptoms</h3>

                <p style={styles.sectionDescription}>
                  Patient symptoms observed during examination
                </p>
              </div>
            </div>

            <textarea
              value={symptoms}
              onChange={(event) => setSymptoms(event.target.value)}
              placeholder='Example: Tooth pain, sensitivity to cold drinks...'
              style={styles.textarea}
            />
          </section>

          {/* DIAGNOSIS */}

          <section style={styles.section}>
            <div style={styles.sectionHeading}>
              <div style={styles.sectionIcon}>
                <Stethoscope size={20} color='#0087E8' />
              </div>

              <div>
                <h3 style={styles.sectionTitle}>Diagnosis *</h3>

                <p style={styles.sectionDescription}>
                  Medical diagnosis after examination
                </p>
              </div>
            </div>

            <textarea
              value={diagnosis}
              onChange={(event) => setDiagnosis(event.target.value)}
              placeholder='Enter diagnosis...'
              style={styles.textarea}
            />
          </section>

          {/* NOTE */}

          <section style={styles.section}>
            <div style={styles.sectionHeading}>
              <div style={styles.sectionIcon}>
                <FileText size={20} color='#0087E8' />
              </div>

              <div>
                <h3 style={styles.sectionTitle}>Medical Notes</h3>

                <p style={styles.sectionDescription}>
                  Follow-up instructions or additional notes
                </p>
              </div>
            </div>

            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder='Example: Return for follow-up after 7 days...'
              style={styles.textarea}
            />
          </section>

          {/* PRESCRIPTION */}

          <section style={styles.section}>
            <div style={styles.prescriptionHeader}>
              <div style={styles.sectionHeading}>
                <div style={styles.sectionIcon}>
                  <Pill size={20} color='#0087E8' />
                </div>

                <div>
                  <h3 style={styles.sectionTitle}>Prescription</h3>

                  <p style={styles.sectionDescription}>
                    Add medicines, dosage and instructions
                  </p>
                </div>
              </div>

              <button style={styles.addMedicineButton} onClick={addMedicine}>
                <Plus size={17} />
                Add Medicine
              </button>
            </div>

            {prescriptions.map((item, index) => (
              <div key={index} style={styles.medicineCard}>
                <div style={styles.medicineHeader}>
                  <div style={styles.medicineNumber}>{index + 1}</div>

                  <strong style={styles.medicineTitle}>
                    Medicine {index + 1}
                  </strong>

                  {prescriptions.length > 1 && (
                    <button
                      style={styles.removeButton}
                      onClick={() => removeMedicine(index)}
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>

                <div style={styles.fieldGrid}>
                  <div>
                    <label style={styles.label}>Medicine name</label>

                    <input
                      value={item.medicine}
                      onChange={(event) =>
                        updateMedicine(
                          index,

                          'medicine',

                          event.target.value,
                        )
                      }
                      placeholder='Paracetamol 500mg'
                      style={styles.input}
                    />
                  </div>

                  <div>
                    <label style={styles.label}>Dosage</label>

                    <input
                      value={item.dosage}
                      onChange={(event) =>
                        updateMedicine(
                          index,

                          'dosage',

                          event.target.value,
                        )
                      }
                      placeholder='1 tablet, twice daily'
                      style={styles.input}
                    />
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 14,
                  }}
                >
                  <label style={styles.label}>Instruction</label>

                  <input
                    value={item.instruction}
                    onChange={(event) =>
                      updateMedicine(
                        index,

                        'instruction',

                        event.target.value,
                      )
                    }
                    placeholder='Take after meals when experiencing pain'
                    style={styles.input}
                  />
                </div>
              </div>
            ))}
          </section>

          {error && <div style={styles.error}>{error}</div>}
        </div>

        {/* FOOTER */}

        <div style={styles.footer}>
          <button
            style={styles.cancelButton}
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            style={
              saving
                ? {
                    ...styles.saveButton,
                    opacity: 0.6,
                  }
                : styles.saveButton
            }
            onClick={saveMedicalRecord}
            disabled={saving}
          >
            <Save size={19} />

            {saving ? 'Saving...' : 'Save & Complete Visit'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  overlay: {
    position: 'fixed',

    inset: 0,

    background: 'rgba(20, 35, 50, 0.55)',

    backdropFilter: 'blur(5px)',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    padding: 24,

    zIndex: 9999,
  },

  modal: {
    width: '100%',

    maxWidth: 950,

    maxHeight: '94vh',

    background: '#F7F9FB',

    borderRadius: 28,

    overflow: 'hidden',

    boxShadow: '0 30px 100px rgba(13, 38, 60, 0.28)',

    display: 'flex',

    flexDirection: 'column',
  },

  header: {
    padding: '24px 28px',

    background: '#FFFFFF',

    borderBottom: '1px solid #E5EBEF',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'space-between',
  },

  headerLeft: {
    display: 'flex',

    alignItems: 'center',

    gap: 14,
  },

  headerIcon: {
    width: 54,

    height: 54,

    borderRadius: 17,

    background: '#EAF6FF',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',
  },

  title: {
    margin: 0,

    fontSize: 25,

    color: '#1E2A35',
  },

  subtitle: {
    margin: '4px 0 0',

    color: '#8B97A2',

    fontSize: 14,
  },

  closeButton: {
    width: 44,

    height: 44,

    border: 'none',

    borderRadius: 14,

    background: '#F1F4F6',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    color: '#66737E',

    cursor: 'pointer',
  },

  patientCard: {
    margin: '20px 24px 0',

    padding: 18,

    background: '#EAF6FF',

    borderRadius: 20,

    display: 'flex',

    alignItems: 'center',

    gap: 14,

    flexWrap: 'wrap',
  },

  patientAvatar: {
    width: 58,

    height: 58,

    borderRadius: 18,

    background: '#FFFFFF',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',
  },

  patientMain: {
    flex: 1,

    minWidth: 180,
  },

  smallLabel: {
    display: 'block',

    color: '#7F8E9A',

    fontSize: 11,

    fontWeight: 800,

    letterSpacing: 0.8,
  },

  patientName: {
    display: 'block',

    color: '#1F2C37',

    fontSize: 18,

    marginTop: 3,
  },

  patientContact: {
    display: 'block',

    color: '#75838F',

    fontSize: 13,

    marginTop: 4,
  },

  appointmentInfo: {
    display: 'flex',

    gap: 10,

    flexWrap: 'wrap',
  },

  appointmentInfoItem: {
    display: 'flex',

    alignItems: 'center',

    gap: 6,

    padding: '9px 12px',

    background: '#FFFFFF',

    borderRadius: 12,

    color: '#44525E',

    fontSize: 13,

    fontWeight: 700,
  },

  reasonBox: {
    margin: '12px 24px 0',

    padding: '13px 15px',

    borderRadius: 15,

    background: '#FFF7DF',

    display: 'flex',

    alignItems: 'flex-start',

    gap: 10,
  },

  reasonLabel: {
    display: 'block',

    color: '#927000',

    fontSize: 11,
  },

  reasonText: {
    display: 'block',

    color: '#554500',

    fontSize: 14,

    marginTop: 3,
  },

  scrollArea: {
    overflowY: 'auto',

    padding: 24,

    flex: 1,
  },

  section: {
    background: '#FFFFFF',

    borderRadius: 20,

    padding: 20,

    marginBottom: 16,

    boxShadow: '0 5px 18px rgba(30, 54, 75, 0.04)',
  },

  sectionHeading: {
    display: 'flex',

    alignItems: 'center',

    gap: 11,

    marginBottom: 15,
  },

  sectionIcon: {
    width: 43,

    height: 43,

    borderRadius: 13,

    background: '#EAF6FF',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,
  },

  sectionTitle: {
    margin: 0,

    color: '#24313C',

    fontSize: 17,
  },

  sectionDescription: {
    margin: '3px 0 0',

    color: '#929DA6',

    fontSize: 12,
  },

  textarea: {
    width: '100%',

    minHeight: 95,

    resize: 'vertical',

    border: '1px solid #DDE5EA',

    borderRadius: 15,

    padding: 14,

    outline: 'none',

    background: '#FAFCFD',

    color: '#34414C',

    fontSize: 14,

    fontFamily: 'inherit',
  },

  prescriptionHeader: {
    display: 'flex',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: 12,

    flexWrap: 'wrap',
  },

  addMedicineButton: {
    height: 40,

    padding: '0 14px',

    border: 'none',

    borderRadius: 12,

    display: 'flex',

    alignItems: 'center',

    gap: 6,

    background: '#0087E8',

    color: '#FFFFFF',

    fontWeight: 800,

    fontSize: 12,

    cursor: 'pointer',
  },

  medicineCard: {
    padding: 17,

    marginTop: 12,

    border: '1px solid #E1E8ED',

    borderRadius: 17,

    background: '#FAFCFD',
  },

  medicineHeader: {
    display: 'flex',

    alignItems: 'center',

    marginBottom: 14,
  },

  medicineNumber: {
    width: 30,

    height: 30,

    borderRadius: 10,

    background: '#EAF6FF',

    color: '#0087E8',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    fontWeight: 800,

    fontSize: 12,
  },

  medicineTitle: {
    marginLeft: 9,

    color: '#35424D',

    fontSize: 14,

    flex: 1,
  },

  removeButton: {
    width: 34,

    height: 34,

    border: 'none',

    borderRadius: 10,

    background: '#FFF0F0',

    color: '#D84A4A',

    display: 'flex',

    alignItems: 'center',

    justifyContent: 'center',

    cursor: 'pointer',
  },

  fieldGrid: {
    display: 'grid',

    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',

    gap: 12,
  },

  label: {
    display: 'block',

    marginBottom: 6,

    color: '#5E6B76',

    fontSize: 12,

    fontWeight: 700,
  },

  input: {
    width: '100%',

    height: 47,

    border: '1px solid #DDE5EA',

    borderRadius: 13,

    padding: '0 13px',

    outline: 'none',

    background: '#FFFFFF',

    color: '#35414C',

    fontSize: 13,
  },

  error: {
    padding: 14,

    borderRadius: 14,

    background: '#FFF0F0',

    color: '#C33F3F',

    fontSize: 13,

    fontWeight: 700,
  },

  footer: {
    padding: '18px 24px',

    background: '#FFFFFF',

    borderTop: '1px solid #E4EAEE',

    display: 'flex',

    justifyContent: 'flex-end',

    gap: 10,
  },

  cancelButton: {
    height: 48,

    padding: '0 19px',

    border: '1px solid #DCE4E9',

    borderRadius: 14,

    color: '#65727D',

    background: '#FFFFFF',

    fontWeight: 700,

    cursor: 'pointer',
  },

  saveButton: {
    height: 48,

    padding: '0 21px',

    border: 'none',

    borderRadius: 14,

    color: '#FFFFFF',

    background: '#18A66A',

    display: 'flex',

    alignItems: 'center',

    gap: 7,

    fontWeight: 800,

    cursor: 'pointer',
  },
};
