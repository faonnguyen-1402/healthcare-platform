import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import API from '../services/api';

import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

export default function RegisterScreen({ navigation }: any) {
  const { colors, isDark, toggleTheme } = useAppTheme();

  const styles = React.useMemo(() => createStyles(colors), [colors]);

  const { width } = useWindowDimensions();

  const isWeb = width >= 700;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // REGISTER

  const register = async () => {
    setError('');

    if (
      !fullName.trim() ||
      !email.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      setError('Please complete all required fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      await API.post('/auth/register', {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || null,
        password,
        role: 'PATIENT',
      });

      Alert.alert(
        'Account created',
        'Your account has been created successfully.',
      );

      navigation.replace('Login', {
        registeredEmail: email.trim().toLowerCase(),
      });
    } catch (error: any) {
      console.log('REGISTER ERROR:', error?.response?.data || error.message);

      const message = error?.response?.data?.message;

      if (Array.isArray(message)) {
        setError(message.join('\n'));
      } else {
        setError(message || 'Unable to create account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const passwordLengthValid = password.length >= 6;

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  return (
    <LinearGradient
      colors={[
        colors.background,
        colors.backgroundSecondary,
        colors.background,
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.page}
    >
      <View pointerEvents='none' style={styles.backgroundCircleOne} />

      <View pointerEvents='none' style={styles.backgroundCircleTwo} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.pageContent}
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, isWeb && { width: 490 }]}>
          {/* TOP ACTIONS */}

          <View style={styles.topActions}>
            <Pressable
              accessibilityRole='button'
              accessibilityLabel='Go back'
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.replace('Login');
                }
              }}
            >
              <Ionicons name='arrow-back' size={22} color={colors.primary} />
            </Pressable>

            <Pressable
              accessibilityRole='button'
              accessibilityLabel={
                isDark ? 'Switch to light mode' : 'Switch to dark mode'
              }
              onPress={toggleTheme}
              style={({ pressed }) => [
                styles.themeButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={21}
                color={isDark ? colors.gold : colors.primary}
              />
            </Pressable>
          </View>

          {/* BRAND */}

          <View style={styles.brand}>
            <LinearGradient
              colors={['#0875D1', '#0756B8']}
              style={styles.brandLogo}
            >
              <Ionicons name='medical' size={27} color='#FFFFFF' />
            </LinearGradient>

            <View>
              <Text style={styles.brandName}>HealthCare</Text>

              <Text style={styles.brandSubtitle}>Appointment Portal</Text>
            </View>
          </View>

          {/* TITLE */}

          <Text style={styles.title}>Create Account</Text>

          <Text style={styles.subtitle}>
            Create your patient account and start managing your healthcare
            appointments.
          </Text>

          {/* VISUAL */}

          <View style={styles.visualBox}>
            <View style={styles.visualIcon}>
              <Ionicons
                name='person-add-outline'
                size={29}
                color={colors.primary}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.visualTitle}>New Patient</Text>

              <Text style={styles.visualText}>
                Register once and book appointments easily.
              </Text>
            </View>
          </View>

          {/* ERROR */}

          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons
                name='alert-circle-outline'
                size={20}
                color={colors.danger}
              />

              <Text style={styles.errorText}>{error}</Text>

              <Pressable
                accessibilityRole='button'
                accessibilityLabel='Dismiss error'
                onPress={() => setError('')}
              >
                <Ionicons name='close' size={19} color={colors.danger} />
              </Pressable>
            </View>
          )}

          {/* FULL NAME */}

          <Text style={styles.label}>
            Full name
            <Text style={styles.required}> *</Text>
          </Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name='person-outline'
              size={20}
              color={colors.textMuted}
            />

            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder='Nguyen Van A'
              placeholderTextColor={colors.textMuted}
              autoCapitalize='words'
              style={styles.input}
            />
          </View>

          {/* EMAIL */}

          <Text style={styles.label}>
            Email address
            <Text style={styles.required}> *</Text>
          </Text>

          <View style={styles.inputContainer}>
            <Ionicons name='mail-outline' size={20} color={colors.textMuted} />

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder='example@gmail.com'
              placeholderTextColor={colors.textMuted}
              keyboardType='email-address'
              autoCapitalize='none'
              autoCorrect={false}
              style={styles.input}
            />
          </View>

          {/* PHONE */}

          <Text style={styles.label}>Phone number</Text>

          <View style={styles.inputContainer}>
            <Ionicons name='call-outline' size={20} color={colors.textMuted} />

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder='0901234567'
              placeholderTextColor={colors.textMuted}
              keyboardType='phone-pad'
              style={styles.input}
            />
          </View>

          {/* PASSWORD */}

          <Text style={styles.label}>
            Password
            <Text style={styles.required}> *</Text>
          </Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name='lock-closed-outline'
              size={20}
              color={colors.textMuted}
            />

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder='At least 6 characters'
              placeholderTextColor={colors.textMuted}
              secureTextEntry={!showPassword}
              autoCapitalize='none'
              autoCorrect={false}
              style={styles.input}
            />

            <Pressable
              accessibilityRole='button'
              accessibilityLabel={
                showPassword ? 'Hide password' : 'Show password'
              }
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={21}
                color={colors.textMuted}
              />
            </Pressable>
          </View>

          {/* PASSWORD VALIDATION */}

          {password.length > 0 && (
            <View style={styles.validationRow}>
              <Ionicons
                name={
                  passwordLengthValid
                    ? 'checkmark-circle'
                    : 'information-circle-outline'
                }
                size={15}
                color={passwordLengthValid ? colors.success : colors.textMuted}
              />

              <Text
                style={[
                  styles.validationText,
                  passwordLengthValid && {
                    color: colors.success,
                  },
                ]}
              >
                At least 6 characters
              </Text>
            </View>
          )}

          {/* CONFIRM PASSWORD */}

          <Text style={styles.label}>
            Confirm password
            <Text style={styles.required}> *</Text>
          </Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name='shield-checkmark-outline'
              size={20}
              color={colors.textMuted}
            />

            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder='Enter password again'
              placeholderTextColor={colors.textMuted}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize='none'
              autoCorrect={false}
              style={styles.input}
              onSubmitEditing={() => {
                if (!loading) register();
              }}
            />

            <Pressable
              accessibilityRole='button'
              accessibilityLabel={
                showConfirmPassword
                  ? 'Hide confirmation password'
                  : 'Show confirmation password'
              }
              style={styles.eyeButton}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Ionicons
                name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                size={21}
                color={colors.textMuted}
              />
            </Pressable>
          </View>

          {confirmPassword.length > 0 && (
            <View style={styles.validationRow}>
              <Ionicons
                name={
                  passwordsMatch ? 'checkmark-circle' : 'close-circle-outline'
                }
                size={15}
                color={passwordsMatch ? colors.success : colors.danger}
              />

              <Text
                style={[
                  styles.validationText,
                  {
                    color: passwordsMatch ? colors.success : colors.danger,
                  },
                ]}
              >
                {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
              </Text>
            </View>
          )}

          {/* REGISTER BUTTON */}

          <Pressable
            onPress={register}
            disabled={loading}
            style={({ pressed }) => [
              styles.registerWrapper,
              pressed && styles.pressed,
              loading && styles.disabledButton,
            ]}
          >
            <LinearGradient
              colors={loading ? ['#64748B', '#475569'] : ['#0875D1', '#0756B8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.registerButton}
            >
              {loading ? (
                <>
                  <ActivityIndicator color='#FFFFFF' />

                  <Text style={styles.registerButtonText}>
                    CREATING ACCOUNT...
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.registerButtonText}>CREATE ACCOUNT</Text>

                  <Ionicons name='arrow-forward' size={20} color='#FFFFFF' />
                </>
              )}
            </LinearGradient>
          </Pressable>

          {/* LOGIN LINK */}

          <View style={styles.loginRow}>
            <Text style={styles.loginQuestion}>Already have an account?</Text>

            <Pressable onPress={() => navigation.replace('Login')}>
              <Text style={styles.loginLink}>Sign in</Text>
            </Pressable>
          </View>

          <View style={styles.footerDivider} />

          {/* SECURITY */}

          <View style={styles.secureRow}>
            <Ionicons
              name='shield-checkmark-outline'
              size={17}
              color={colors.success}
            />

            <Text style={styles.secureText}>
              Secure healthcare registration
            </Text>
          </View>
        </View>

        <Text style={styles.footerText}>
          HealthCare — Your health, our priority.
        </Text>
      </ScrollView>
    </LinearGradient>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: colors.background,
      overflow: 'hidden',
    },

    scroll: {
      flex: 1,
    },

    pageContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 24,
    },

    backgroundCircleOne: {
      position: 'absolute',
      width: 400,
      height: 400,
      borderRadius: 200,
      backgroundColor: colors.primarySoft,
      right: -140,
      top: -150,
      opacity: 0.6,
    },

    backgroundCircleTwo: {
      position: 'absolute',
      width: 350,
      height: 350,
      borderRadius: 175,
      backgroundColor: colors.primarySoft,
      left: -130,
      bottom: -130,
      opacity: 0.5,
    },

    card: {
      width: '100%',
      maxWidth: 490,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 24,
      padding: 24,
      shadowColor: colors.shadow,
      shadowOpacity: 0.12,
      shadowRadius: 25,
      shadowOffset: {
        width: 0,
        height: 10,
      },
      elevation: 5,
    },

    topActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
    },

    backButton: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    themeButton: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },

    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      marginBottom: 20,
    },

    brandLogo: {
      width: 45,
      height: 45,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },

    brandName: {
      fontSize: 19,
      color: colors.text,
      fontWeight: '800',
    },

    brandSubtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },

    title: {
      color: colors.text,
      fontSize: 27,
      fontWeight: '800',
      letterSpacing: -0.5,
    },

    subtitle: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 7,
      marginBottom: 17,
    },

    visualBox: {
      minHeight: 72,
      borderRadius: 15,
      backgroundColor: colors.surfaceSecondary,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },

    visualIcon: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    visualTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '800',
    },

    visualText: {
      color: colors.textMuted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },

    errorBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      backgroundColor: colors.dangerSoft,
      padding: 12,
      borderRadius: 12,
      marginTop: 12,
      marginBottom: 5,
      borderWidth: 1,
      borderColor: colors.danger,
    },

    errorText: {
      color: colors.danger,
      fontSize: 13,
      lineHeight: 19,
      flex: 1,
    },

    label: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: '700',
      marginTop: 13,
      marginBottom: 7,
    },

    required: {
      color: colors.danger,
      fontWeight: '800',
    },

    inputContainer: {
      height: 47,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      paddingHorizontal: 13,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },

    input: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      color: colors.text,
      fontSize: 14,
      outlineStyle: 'none' as any,
    },

    eyeButton: {
      padding: 4,
    },

    validationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 6,
    },

    validationText: {
      color: colors.textMuted,
      fontSize: 12,
    },

    registerWrapper: {
      marginTop: 21,
    },

    registerButton: {
      height: 48,
      borderRadius: 13,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      shadowColor: colors.shadow,
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: {
        width: 0,
        height: 5,
      },
    },

    registerButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '800',
    },

    disabledButton: {
      opacity: 0.8,
    },

    loginRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 5,
      marginTop: 19,
    },

    loginQuestion: {
      color: colors.textMuted,
      fontSize: 13,
    },

    loginLink: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '800',
    },

    footerDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginTop: 19,
      marginBottom: 14,
    },

    secureRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },

    secureText: {
      color: colors.textMuted,
      fontSize: 12,
    },

    footerText: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 17,
      textAlign: 'center',
    },

    pressed: {
      opacity: 0.75,
    },
  });
