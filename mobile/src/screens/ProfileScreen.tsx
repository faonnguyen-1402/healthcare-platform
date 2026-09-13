import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { LinearGradient } from 'expo-linear-gradient';

import PatientLayout from '../components/PatientLayout';

import API from '../services/api';

import { clearAuth, getUser, saveUser } from '../storage/authStorage';

export default function ProfileScreen({ navigation }: any) {
  const [userId, setUserId] = useState<number | null>(null);

  const [fullName, setFullName] = useState('');

  const [email, setEmail] = useState('');

  const [phone, setPhone] = useState('');

  const [role, setRole] = useState('');

  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const loadProfile = async () => {
    try {
      setLoading(true);

      setError('');

      const localUser = await getUser();

      if (!localUser) {
        setError('User information not found.');

        return;
      }

      setUserId(localUser.id);

      const response = await API.get(`/profile/${localUser.id}`);

      const user = response.data;

      setFullName(user.fullName || '');

      setEmail(user.email || '');

      setPhone(user.phone || '');

      setRole(user.role || 'PATIENT');
    } catch (error: any) {
      console.log('PROFILE ERROR:', error?.response?.data || error.message);

      setError(error?.response?.data?.message || 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const saveProfile = async () => {
    if (!userId) {
      return;
    }

    if (!fullName.trim()) {
      Alert.alert('Validation', 'Full name is required.');

      return;
    }

    try {
      setSaving(true);

      const response = await API.put(`/profile/${userId}`, {
        fullName: fullName.trim(),

        phone: phone.trim() || null,
      });

      const updated = response.data;

      await saveUser(updated);

      setFullName(updated.fullName || '');

      setPhone(updated.phone || '');

      setEmail(updated.email || '');

      setRole(updated.role || 'PATIENT');

      setEditing(false);

      Alert.alert(
        'Profile updated',
        'Your information has been saved successfully.',
      );
    } catch (error: any) {
      console.log(
        'UPDATE PROFILE ERROR:',
        error?.response?.data || error.message,
      );

      Alert.alert(
        'Unable to update profile',
        error?.response?.data?.message || 'Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = async () => {
    setEditing(false);

    await loadProfile();
  };

  const logout = async () => {
    await clearAuth();

    navigation.reset({
      index: 0,

      routes: [
        {
          name: 'Login',
        },
      ],
    });
  };

  if (loading) {
    return (
      <PatientLayout
        navigation={navigation}
        title='My Profile'
        subtitle='Manage your personal information'
      >
        <View style={styles.center}>
          <ActivityIndicator size='large' color='#0087E8' />

          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </PatientLayout>
    );
  }

  return (
    <PatientLayout
      navigation={navigation}
      title='My Profile'
      subtitle='Manage your personal information'
    >
      {error ? (
        <View style={styles.errorCard}>
          <Ionicons name='alert-circle-outline' size={48} color='#0087E8' />

          <Text style={styles.errorTitle}>Profile unavailable</Text>

          <Text style={styles.errorText}>{error}</Text>

          <Pressable style={styles.retryButton} onPress={loadProfile}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <LinearGradient
            colors={['#0087E8', '#0066CC']}
            style={styles.profileHeader}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {fullName.charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>

            <View style={styles.headerInfo}>
              <Text style={styles.headerName}>{fullName}</Text>

              <Text style={styles.headerEmail}>{email}</Text>

              <View style={styles.roleBadge}>
                <Ionicons name='person-outline' size={15} color='#0066CC' />

                <Text style={styles.roleText}>{role}</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.profileCard}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>Personal Information</Text>

                <Text style={styles.cardSubtitle}>
                  Keep your contact information up to date.
                </Text>
              </View>

              {!editing && (
                <Pressable
                  style={styles.editButton}
                  onPress={() => setEditing(true)}
                >
                  <Ionicons name='create-outline' size={20} color='#0087E8' />

                  <Text style={styles.editButtonText}>Edit</Text>
                </Pressable>
              )}
            </View>

            <Text style={styles.label}>Full name</Text>

            <View style={[styles.inputBox, !editing && styles.disabledInput]}>
              <Ionicons name='person-outline' size={21} color='#0087E8' />

              <TextInput
                value={fullName}
                onChangeText={setFullName}
                editable={editing}
                style={styles.input}
              />
            </View>

            <Text style={styles.label}>Email address</Text>

            <View style={[styles.inputBox, styles.disabledInput]}>
              <Ionicons name='mail-outline' size={21} color='#0087E8' />

              <TextInput value={email} editable={false} style={styles.input} />

              <Ionicons name='lock-closed-outline' size={17} color='#98A2AA' />
            </View>

            <Text style={styles.helpText}>
              Email cannot be changed in this demo version.
            </Text>

            <Text style={styles.label}>Phone number</Text>

            <View style={[styles.inputBox, !editing && styles.disabledInput]}>
              <Ionicons name='call-outline' size={21} color='#0087E8' />

              <TextInput
                value={phone}
                onChangeText={setPhone}
                editable={editing}
                keyboardType='phone-pad'
                placeholder='Enter phone number'
                placeholderTextColor='#9AA4AD'
                style={styles.input}
              />
            </View>

            {editing && (
              <View style={styles.actionRow}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={cancelEdit}
                  disabled={saving}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>

                <Pressable
                  style={[styles.saveButton, saving && styles.buttonDisabled]}
                  onPress={saveProfile}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color='#FFFFFF' />
                  ) : (
                    <>
                      <Ionicons name='save-outline' size={20} color='#FFFFFF' />

                      <Text style={styles.saveText}>Save Changes</Text>
                    </>
                  )}
                </Pressable>
              </View>
            )}
          </View>

          <View style={styles.securityCard}>
            <View style={styles.securityIcon}>
              <Ionicons
                name='shield-checkmark-outline'
                size={28}
                color='#18A66A'
              />
            </View>

            <View
              style={{
                flex: 1,
              }}
            >
              <Text style={styles.securityTitle}>Account Security</Text>

              <Text style={styles.securityDescription}>
                Your account is protected by secure authentication.
              </Text>
            </View>
          </View>

          <Pressable style={styles.logoutButton} onPress={logout}>
            <Ionicons name='log-out-outline' size={22} color='#D64B4B' />

            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        </>
      )}
    </PatientLayout>
  );
}

const styles = StyleSheet.create({
  center: {
    minHeight: 430,

    alignItems: 'center',

    justifyContent: 'center',
  },

  loadingText: {
    marginTop: 13,

    color: '#7D8A95',

    fontSize: 16,
  },

  profileHeader: {
    minHeight: 210,

    borderRadius: 28,

    padding: 30,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 22,

    marginBottom: 22,

    shadowColor: '#0066CC',

    shadowOpacity: 0.16,

    shadowRadius: 18,

    shadowOffset: {
      width: 0,

      height: 8,
    },
  },

  avatar: {
    width: 110,

    height: 110,

    borderRadius: 35,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  avatarText: {
    color: '#0087E8',

    fontSize: 42,

    fontWeight: '900',
  },

  headerInfo: {
    flex: 1,
  },

  headerName: {
    color: '#FFFFFF',

    fontSize: 32,

    fontWeight: '900',
  },

  headerEmail: {
    color: '#DCEFFF',

    fontSize: 16,

    marginTop: 7,
  },

  roleBadge: {
    alignSelf: 'flex-start',

    minHeight: 35,

    paddingHorizontal: 12,

    borderRadius: 18,

    backgroundColor: '#FFFFFF',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 5,

    marginTop: 15,
  },

  roleText: {
    color: '#0066CC',

    fontSize: 12,

    fontWeight: '800',
  },

  profileCard: {
    backgroundColor: '#FFFFFF',

    borderRadius: 25,

    padding: 26,

    marginBottom: 20,

    shadowColor: '#193147',

    shadowOpacity: 0.05,

    shadowRadius: 12,

    shadowOffset: {
      width: 0,

      height: 5,
    },
  },

  cardHeader: {
    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    marginBottom: 22,
  },

  cardTitle: {
    color: '#24313D',

    fontSize: 25,

    fontWeight: '800',
  },

  cardSubtitle: {
    color: '#87939D',

    fontSize: 14,

    marginTop: 4,
  },

  editButton: {
    minHeight: 44,

    paddingHorizontal: 15,

    borderRadius: 22,

    backgroundColor: '#EAF6FF',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 6,
  },

  editButtonText: {
    color: '#0087E8',

    fontSize: 14,

    fontWeight: '800',
  },

  label: {
    color: '#44515C',

    fontSize: 15,

    fontWeight: '800',

    marginBottom: 8,

    marginTop: 15,
  },

  inputBox: {
    minHeight: 58,

    borderWidth: 1,

    borderColor: '#DCE4E9',

    borderRadius: 16,

    paddingHorizontal: 15,

    backgroundColor: '#FFFFFF',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 10,
  },

  disabledInput: {
    backgroundColor: '#F6F8F9',
  },

  input: {
    flex: 1,

    height: 56,

    color: '#283642',

    fontSize: 16,

    outlineStyle: 'none' as any,
  },

  helpText: {
    color: '#98A2AB',

    fontSize: 12,

    marginTop: 6,
  },

  actionRow: {
    flexDirection: 'row',

    gap: 12,

    justifyContent: 'flex-end',

    marginTop: 27,
  },

  cancelButton: {
    minHeight: 52,

    paddingHorizontal: 23,

    borderRadius: 26,

    borderWidth: 1,

    borderColor: '#DCE4E9',

    backgroundColor: '#FFFFFF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  cancelText: {
    color: '#687681',

    fontSize: 15,

    fontWeight: '800',
  },

  saveButton: {
    minHeight: 52,

    paddingHorizontal: 23,

    borderRadius: 26,

    backgroundColor: '#0087E8',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 7,
  },

  saveText: {
    color: '#FFFFFF',

    fontSize: 15,

    fontWeight: '800',
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  securityCard: {
    minHeight: 100,

    backgroundColor: '#EAF8F1',

    borderRadius: 22,

    padding: 20,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 14,

    marginBottom: 18,
  },

  securityIcon: {
    width: 58,

    height: 58,

    borderRadius: 18,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  securityTitle: {
    color: '#263B32',

    fontSize: 18,

    fontWeight: '800',
  },

  securityDescription: {
    color: '#5F756A',

    fontSize: 14,

    marginTop: 4,

    lineHeight: 21,
  },

  logoutButton: {
    minHeight: 58,

    borderWidth: 1,

    borderColor: '#F0CCCC',

    borderRadius: 29,

    backgroundColor: '#FFF7F7',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 8,

    marginBottom: 30,
  },

  logoutText: {
    color: '#D64B4B',

    fontSize: 16,

    fontWeight: '800',
  },

  errorCard: {
    minHeight: 420,

    backgroundColor: '#FFFFFF',

    borderRadius: 25,

    alignItems: 'center',

    justifyContent: 'center',

    padding: 30,
  },

  errorTitle: {
    color: '#26333F',

    fontSize: 22,

    fontWeight: '800',

    marginTop: 15,
  },

  errorText: {
    color: '#83909B',

    fontSize: 15,

    textAlign: 'center',

    marginTop: 8,
  },

  retryButton: {
    minHeight: 48,

    paddingHorizontal: 20,

    borderRadius: 24,

    backgroundColor: '#0087E8',

    alignItems: 'center',

    justifyContent: 'center',

    marginTop: 20,
  },

  retryText: {
    color: '#FFFFFF',

    fontWeight: '800',
  },
});
