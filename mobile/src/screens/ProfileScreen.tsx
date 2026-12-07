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
import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

export default function ProfileScreen({ navigation }: any) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);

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
    if (!userId) return;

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
      routes: [{ name: 'Login' }],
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
          <ActivityIndicator size='large' color={colors.primary} />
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
          <Ionicons
            name='alert-circle-outline'
            size={48}
            color={colors.primary}
          />
          <Text style={styles.errorTitle}>Profile unavailable</Text>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable style={styles.retryButton} onPress={loadProfile}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.content}>
          {/* PROFILE BANNER */}

          <LinearGradient
            colors={[colors.heroStart, colors.heroMiddle, colors.heroEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.profileHeader}
          >
            <View pointerEvents='none' style={styles.decorCircle} />

            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {fullName.charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>

            <View style={styles.headerInfo}>
              <Text style={styles.headerName}>{fullName}</Text>
              <Text style={styles.headerEmail}>{email}</Text>

              <View style={styles.roleBadge}>
                <Ionicons name='person-outline' size={15} color='#0756B8' />
                <Text style={styles.roleText}>{role}</Text>
              </View>
            </View>
          </LinearGradient>

          {/* PERSONAL INFORMATION */}

          <View style={styles.profileCard}>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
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
                  <Ionicons
                    name='create-outline'
                    size={20}
                    color={colors.primary}
                  />
                  <Text style={styles.editButtonText}>Edit</Text>
                </Pressable>
              )}
            </View>

            <Text style={styles.label}>Full name</Text>

            <View style={[styles.inputBox, !editing && styles.disabledInput]}>
              <Ionicons
                name='person-outline'
                size={20}
                color={colors.primary}
              />

              <TextInput
                value={fullName}
                onChangeText={setFullName}
                editable={editing}
                style={styles.input}
              />
            </View>

            <Text style={styles.label}>Email address</Text>

            <View style={[styles.inputBox, styles.disabledInput]}>
              <Ionicons name='mail-outline' size={20} color={colors.primary} />

              <TextInput value={email} editable={false} style={styles.input} />

              <Ionicons
                name='lock-closed-outline'
                size={17}
                color={colors.textMuted}
              />
            </View>

            <Text style={styles.helpText}>
              Email cannot be changed in this demo version.
            </Text>

            <Text style={styles.label}>Phone number</Text>

            <View style={[styles.inputBox, !editing && styles.disabledInput]}>
              <Ionicons name='call-outline' size={20} color={colors.primary} />

              <TextInput
                value={phone}
                onChangeText={setPhone}
                editable={editing}
                keyboardType='phone-pad'
                placeholder='Enter phone number'
                placeholderTextColor={colors.textMuted}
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

          {/* ACCOUNT SECURITY */}

          <View style={styles.securityCard}>
            <View style={styles.securityIcon}>
              <Ionicons
                name='shield-checkmark-outline'
                size={26}
                color={colors.success}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.securityTitle}>Account Security</Text>
              <Text style={styles.securityDescription}>
                Your account is protected by secure authentication.
              </Text>
            </View>
          </View>

          {/* APPEARANCE */}

          <AppearanceCard />

          {/* SIGN OUT */}

          <Pressable style={styles.logoutButton} onPress={logout}>
            <Ionicons name='log-out-outline' size={22} color={colors.danger} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        </View>
      )}
    </PatientLayout>
  );
}

function AppearanceCard() {
  const { colors, isDark, toggleTheme } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole='switch'
      accessibilityState={{ checked: isDark }}
      accessibilityLabel='Dark mode'
      onPress={toggleTheme}
      style={styles.appearanceCard}
    >
      <View style={styles.appearanceIcon}>
        <Ionicons
          name={isDark ? 'moon-outline' : 'sunny-outline'}
          size={24}
          color={colors.primary}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.appearanceTitle}>Appearance</Text>
        <Text style={styles.appearanceSubtitle}>
          {isDark ? 'Dark mode is enabled' : 'Light mode is enabled'}
        </Text>
      </View>

      <View
        style={[styles.switchTrack, isDark && { backgroundColor: '#0875D1' }]}
      >
        <View
          style={[styles.switchThumb, isDark && { alignSelf: 'flex-end' }]}
        />
      </View>
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    content: {
      width: '100%',
      maxWidth: 1050,
      alignSelf: 'center',
    },
    center: { minHeight: 350, alignItems: 'center', justifyContent: 'center' },
    loadingText: { marginTop: 13, color: colors.textMuted, fontSize: 14 },
    profileHeader: {
      minHeight: 165,
      borderRadius: 21,
      padding: 24,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 18,
      marginBottom: 18,
      overflow: 'hidden',
      shadowColor: colors.shadow,
      shadowOpacity: 0.12,
      shadowRadius: 15,
      shadowOffset: { width: 0, height: 6 },
    },
    decorCircle: {
      position: 'absolute',
      width: 280,
      height: 280,
      borderRadius: 140,
      right: -60,
      top: -150,
      backgroundColor: 'rgba(255,255,255,0.08)',
    },
    avatar: {
      width: 82,
      height: 82,
      borderRadius: 26,
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: { color: '#0756B8', fontSize: 32, fontWeight: '900' },
    headerInfo: { flex: 1, minWidth: 0 },
    headerName: { color: '#FFFFFF', fontSize: 25, fontWeight: '800' },
    headerEmail: { color: '#DCEFFF', fontSize: 14, marginTop: 6 },
    roleBadge: {
      alignSelf: 'flex-start',
      minHeight: 29,
      paddingHorizontal: 10,
      borderRadius: 12,
      backgroundColor: '#FFFFFF',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 10,
    },
    roleText: { color: '#0756B8', fontSize: 11, fontWeight: '800' },

    profileCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 22,
      marginBottom: 17,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOpacity: 0.05,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
      gap: 12,
    },
    cardTitle: { color: colors.text, fontSize: 21, fontWeight: '800' },
    cardSubtitle: { color: colors.textMuted, fontSize: 14, marginTop: 4 },
    editButton: {
      minHeight: 42,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: colors.primarySoft,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    editButtonText: { color: colors.primary, fontSize: 14, fontWeight: '800' },
    label: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 7,
      marginTop: 13,
    },
    inputBox: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 13,
      backgroundColor: colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    disabledInput: { backgroundColor: colors.surfaceSecondary },
    input: {
      flex: 1,
      height: 46,
      color: colors.text,
      fontSize: 15,
      outlineStyle: 'none' as any,
    },
    helpText: { color: colors.textMuted, fontSize: 12, marginTop: 6 },
    actionRow: {
      flexDirection: 'row',
      gap: 10,
      justifyContent: 'flex-end',
      marginTop: 20,
      flexWrap: 'wrap',
    },
    cancelButton: {
      minHeight: 44,
      paddingHorizontal: 20,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelText: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: '800',
    },
    saveButton: {
      minHeight: 44,
      paddingHorizontal: 20,
      borderRadius: 12,
      backgroundColor: '#0756B8',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
    },
    saveText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
    buttonDisabled: { opacity: 0.6 },

    securityCard: {
      minHeight: 82,
      backgroundColor: colors.successSoft,
      borderRadius: 17,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 15,
    },
    securityIcon: {
      width: 48,
      height: 48,
      borderRadius: 15,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    securityTitle: { color: colors.success, fontSize: 16, fontWeight: '800' },
    securityDescription: {
      color: colors.success,
      fontSize: 13,
      marginTop: 4,
      lineHeight: 20,
    },

    appearanceCard: {
      minHeight: 82,
      backgroundColor: colors.surface,
      borderRadius: 17,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },
    appearanceIcon: {
      width: 48,
      height: 48,
      borderRadius: 15,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    appearanceTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
    appearanceSubtitle: { color: colors.textMuted, fontSize: 13, marginTop: 4 },
    switchTrack: {
      width: 44,
      height: 26,
      padding: 3,
      borderRadius: 20,
      backgroundColor: '#94A3B8',
      justifyContent: 'center',
    },
    switchThumb: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: '#FFFFFF',
      alignSelf: 'flex-start',
    },

    logoutButton: {
      minHeight: 46,
      borderWidth: 1,
      borderColor: colors.danger,
      borderRadius: 13,
      backgroundColor: colors.dangerSoft,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginBottom: 22,
    },
    logoutText: { color: colors.danger, fontSize: 14, fontWeight: '800' },

    errorCard: {
      minHeight: 350,
      backgroundColor: colors.surface,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 25,
      borderWidth: 1,
      borderColor: colors.border,
    },
    errorTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
      marginTop: 15,
    },
    errorText: {
      color: colors.textMuted,
      fontSize: 14,
      textAlign: 'center',
      marginTop: 8,
    },
    retryButton: {
      minHeight: 44,
      paddingHorizontal: 20,
      borderRadius: 12,
      backgroundColor: '#0756B8',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 20,
    },
    retryText: { color: '#FFFFFF', fontWeight: '800' },
  });
