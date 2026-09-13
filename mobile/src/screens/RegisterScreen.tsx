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

export default function RegisterScreen({ navigation }: any) {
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

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps='handled'
    >
      <View style={styles.backgroundCircleOne} />

      <View style={styles.backgroundCircleTwo} />

      <View
        style={[
          styles.card,

          isWeb && {
            width: 520,
          },
        ]}
      >
        {/* BACK */}

        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name='arrow-back' size={22} color='#0087E8' />
        </Pressable>

        {/* BRAND */}

        <View style={styles.brand}>
          <View style={styles.brandLogo}>
            <Ionicons name='medical' size={25} color='#FFFFFF' />
          </View>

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
            <Ionicons name='person-add-outline' size={38} color='#0087E8' />
          </View>

          <View
            style={{
              flex: 1,
            }}
          >
            <Text style={styles.visualTitle}>New Patient</Text>

            <Text style={styles.visualText}>
              Register once and book appointments easily.
            </Text>
          </View>
        </View>

        {/* ERROR */}

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name='alert-circle-outline' size={20} color='#C64747' />

            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* FULL NAME */}

        <Text style={styles.label}>Full name *</Text>

        <View style={styles.inputContainer}>
          <Ionicons name='person-outline' size={20} color='#778591' />

          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder='Nguyen Van A'
            placeholderTextColor='#A2ABB3'
            style={styles.input}
          />
        </View>

        {/* EMAIL */}

        <Text style={styles.label}>Email address *</Text>

        <View style={styles.inputContainer}>
          <Ionicons name='mail-outline' size={20} color='#778591' />

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder='example@gmail.com'
            placeholderTextColor='#A2ABB3'
            keyboardType='email-address'
            autoCapitalize='none'
            style={styles.input}
          />
        </View>

        {/* PHONE */}

        <Text style={styles.label}>Phone number</Text>

        <View style={styles.inputContainer}>
          <Ionicons name='call-outline' size={20} color='#778591' />

          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder='0901234567'
            placeholderTextColor='#A2ABB3'
            keyboardType='phone-pad'
            style={styles.input}
          />
        </View>

        {/* PASSWORD */}

        <Text style={styles.label}>Password *</Text>

        <View style={styles.inputContainer}>
          <Ionicons name='lock-closed-outline' size={20} color='#778591' />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder='At least 6 characters'
            placeholderTextColor='#A2ABB3'
            secureTextEntry={!showPassword}
            style={styles.input}
          />

          <Pressable
            style={styles.eyeButton}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={21}
              color='#778591'
            />
          </Pressable>
        </View>

        {/* CONFIRM PASSWORD */}

        <Text style={styles.label}>Confirm password *</Text>

        <View style={styles.inputContainer}>
          <Ionicons name='shield-checkmark-outline' size={20} color='#778591' />

          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder='Enter password again'
            placeholderTextColor='#A2ABB3'
            secureTextEntry={!showConfirmPassword}
            style={styles.input}
          />

          <Pressable
            style={styles.eyeButton}
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Ionicons
              name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
              size={21}
              color='#778591'
            />
          </Pressable>
        </View>

        {/* REGISTER */}

        <Pressable
          onPress={register}
          disabled={loading}
          style={{
            marginTop: 26,
          }}
        >
          <LinearGradient
            colors={loading ? ['#D6DADF', '#BABFC5'] : ['#F6C85F', '#EFAE35']}
            start={{
              x: 0,
              y: 0,
            }}
            end={{
              x: 1,
              y: 0,
            }}
            style={styles.registerButton}
          >
            {loading ? (
              <ActivityIndicator color='#FFFFFF' />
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

        <View style={styles.secureRow}>
          <Ionicons name='shield-checkmark-outline' size={17} color='#18A66A' />

          <Text style={styles.secureText}>Secure healthcare registration</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,

    backgroundColor: '#FFFDF8',
  },

  pageContent: {
    minHeight: '100%',

    alignItems: 'center',

    justifyContent: 'center',

    paddingHorizontal: 20,

    paddingVertical: 45,

    overflow: 'hidden',
  },

  backgroundCircleOne: {
    position: 'absolute',

    width: 360,

    height: 360,

    borderRadius: 180,

    backgroundColor: '#EAF6FF',

    right: -120,

    top: -110,
  },

  backgroundCircleTwo: {
    position: 'absolute',

    width: 300,

    height: 300,

    borderRadius: 150,

    backgroundColor: '#FFF5DF',

    left: -110,

    bottom: -110,
  },

  card: {
    width: '100%',

    maxWidth: 520,

    backgroundColor: '#FFFFFF',

    borderRadius: 30,

    padding: 30,

    shadowColor: '#1E354A',

    shadowOpacity: 0.12,

    shadowRadius: 30,

    shadowOffset: {
      width: 0,
      height: 12,
    },

    elevation: 8,

    zIndex: 2,
  },

  backButton: {
    width: 45,

    height: 45,

    borderRadius: 14,

    backgroundColor: '#EEF7FF',

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: 22,
  },

  brand: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 11,

    marginBottom: 27,
  },

  brandLogo: {
    width: 48,

    height: 48,

    borderRadius: 15,

    backgroundColor: '#0087E8',

    alignItems: 'center',

    justifyContent: 'center',
  },

  brandName: {
    fontSize: 19,

    color: '#18232D',

    fontWeight: '800',
  },

  brandSubtitle: {
    color: '#8B96A0',

    fontSize: 12,

    marginTop: 2,
  },

  title: {
    color: '#17232E',

    fontSize: 32,

    fontWeight: '900',

    letterSpacing: -0.7,
  },

  subtitle: {
    color: '#788691',

    fontSize: 14,

    lineHeight: 22,

    marginTop: 8,

    marginBottom: 22,
  },

  visualBox: {
    minHeight: 90,

    borderRadius: 20,

    backgroundColor: '#F3F9FD',

    padding: 16,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 13,

    marginBottom: 22,
  },

  visualIcon: {
    width: 58,

    height: 58,

    borderRadius: 18,

    backgroundColor: '#E4F4FF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  visualTitle: {
    color: '#26343F',

    fontSize: 16,

    fontWeight: '800',
  },

  visualText: {
    color: '#83909B',

    fontSize: 12,

    lineHeight: 18,

    marginTop: 4,
  },

  errorBox: {
    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: 8,

    backgroundColor: '#FFF0F0',

    padding: 13,

    borderRadius: 13,

    marginBottom: 17,
  },

  errorText: {
    color: '#B64343',

    fontSize: 13,

    lineHeight: 19,

    flex: 1,
  },

  label: {
    color: '#3C4853',

    fontSize: 14,

    fontWeight: '800',

    marginTop: 16,

    marginBottom: 7,
  },

  inputContainer: {
    height: 56,

    borderWidth: 1,

    borderColor: '#DCE4E9',

    borderRadius: 16,

    backgroundColor: '#FBFCFD',

    paddingHorizontal: 14,

    flexDirection: 'row',

    alignItems: 'center',

    gap: 9,
  },

  input: {
    flex: 1,

    height: '100%',

    color: '#27343F',

    fontSize: 15,

    outlineStyle: 'none' as any,
  },

  eyeButton: {
    padding: 4,
  },

  registerButton: {
    height: 58,

    borderRadius: 29,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 9,

    shadowColor: '#EFAE35',

    shadowOpacity: 0.22,

    shadowRadius: 12,

    shadowOffset: {
      width: 0,
      height: 6,
    },
  },

  registerButtonText: {
    color: '#FFFFFF',

    fontSize: 15,

    fontWeight: '900',
  },

  loginRow: {
    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    gap: 5,

    marginTop: 22,
  },

  loginQuestion: {
    color: '#84909A',

    fontSize: 13,
  },

  loginLink: {
    color: '#0087E8',

    fontSize: 13,

    fontWeight: '800',
  },

  footerDivider: {
    height: 1,

    backgroundColor: '#EDF1F3',

    marginTop: 24,

    marginBottom: 16,
  },

  secureRow: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 6,
  },

  secureText: {
    color: '#7E8A94',

    fontSize: 11,
  },
});
