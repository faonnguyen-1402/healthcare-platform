import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import API from '../services/api';
import { saveToken, saveUser } from '../storage/authStorage';
import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

export default function LoginScreen({ navigation, route }: any) {
  const { colors, isDark, toggleTheme } = useAppTheme();

  const styles = React.useMemo(() => createStyles(colors), [colors]);

  const { width } = useWindowDimensions();

  const [email, setEmail] = useState('patient@gmail.com');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const cardWidth = width >= 600 ? 430 : '100%';

  // Nhận email từ RegisterScreen sau khi đăng ký thành công.

  useEffect(() => {
    const registeredEmail = route?.params?.registeredEmail;

    if (registeredEmail) {
      setEmail(registeredEmail);
      setPassword('');
    }
  }, [route?.params?.registeredEmail]);

  const login = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập email và mật khẩu.');
      return;
    }

    try {
      setLoading(true);

      const response = await API.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });

      const { access_token, user } = response.data;

      if (!access_token) {
        throw new Error('Token không tồn tại');
      }

      // Patient Portal chỉ cho tài khoản PATIENT đăng nhập.

      if (user?.role !== 'PATIENT') {
        Alert.alert(
          'Không thể đăng nhập',
          'Tài khoản này không phải tài khoản bệnh nhân.',
        );
        return;
      }

      await saveToken(access_token);
      await saveUser(user);

      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch (error: any) {
      console.log('LOGIN ERROR:', error?.response?.data || error.message);

      const message = error?.response?.data?.message;

      Alert.alert(
        'Đăng nhập thất bại',
        Array.isArray(message)
          ? message.join('\n')
          : message || 'Email hoặc mật khẩu không đúng.',
      );
    } finally {
      setLoading(false);
    }
  };

  const goToRegister = () => {
    navigation.navigate('Register');
  };

  const forgotPassword = () => {
    Alert.alert(
      'Forgot Password',
      'Chức năng đặt lại mật khẩu sẽ được hoàn thiện ở bước tiếp theo.',
    );
  };

  return (
    <LinearGradient
      colors={[
        colors.background,
        colors.backgroundSecondary,
        colors.background,
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.background}
    >
      <View pointerEvents='none' style={styles.decorCircleOne} />

      <View pointerEvents='none' style={styles.decorCircleTwo} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { width: cardWidth as any }]}>
          {/* BRAND AND THEME */}

          <View style={styles.topRow}>
            <View style={styles.brandContainer}>
              <LinearGradient
                colors={['#0875D1', '#0756B8']}
                style={styles.logoCircle}
              >
                <Ionicons name='medical' size={27} color='#FFFFFF' />
              </LinearGradient>

              <View>
                <Text style={styles.brandName}>HealthCare</Text>
                <Text style={styles.brandSub}>Appointment Portal</Text>
              </View>
            </View>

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

          {/* WELCOME */}

          <View style={styles.welcomeSection}>
            <View style={styles.heroIcon}>
              <Ionicons name='heart-outline' size={34} color={colors.primary} />
            </View>

            <Text style={styles.welcome}>Welcome back</Text>

            <Text style={styles.subtitle}>
              Sign in to manage your healthcare appointments.
            </Text>
          </View>

          {/* EMAIL */}

          <Text style={styles.label}>Email address</Text>

          <View style={styles.inputWrapper}>
            <Ionicons name='mail-outline' size={20} color={colors.textMuted} />

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder='name@example.com'
              placeholderTextColor={colors.textMuted}
              autoCapitalize='none'
              autoCorrect={false}
              keyboardType='email-address'
              style={styles.input}
            />
          </View>

          {/* PASSWORD */}

          <Text style={styles.label}>Password</Text>

          <View style={styles.inputWrapper}>
            <Ionicons
              name='lock-closed-outline'
              size={20}
              color={colors.textMuted}
            />

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder='Enter password'
              placeholderTextColor={colors.textMuted}
              secureTextEntry={!showPassword}
              autoCapitalize='none'
              style={styles.input}
              onSubmitEditing={() => {
                if (!loading) login();
              }}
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

          {/* LOGIN OPTIONS */}

          <View style={styles.optionsRow}>
            <Pressable
              accessibilityRole='checkbox'
              accessibilityState={{ checked: rememberMe }}
              style={styles.rememberRow}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <Ionicons
                name={rememberMe ? 'checkbox' : 'square-outline'}
                size={19}
                color={colors.primary}
              />

              <Text style={styles.optionText}>Remember me</Text>
            </Pressable>

            <Pressable onPress={forgotPassword}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </Pressable>
          </View>

          {/* SIGN IN */}

          <Pressable
            onPress={login}
            disabled={loading}
            style={({ pressed }) => [
              loading && styles.disabledButton,
              pressed && styles.pressed,
            ]}
          >
            <LinearGradient
              colors={loading ? ['#64748B', '#475569'] : ['#0875D1', '#0756B8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.loginButton}
            >
              {loading ? (
                <>
                  <ActivityIndicator size='small' color='#FFFFFF' />
                  <Text style={styles.loginText}>SIGNING IN...</Text>
                </>
              ) : (
                <>
                  <Text style={styles.loginText}>SIGN IN</Text>
                  <Ionicons name='arrow-forward' size={19} color='#FFFFFF' />
                </>
              )}
            </LinearGradient>
          </Pressable>

          {/* REGISTER LINK */}

          <View style={styles.registerRow}>
            <Text style={styles.registerNormal}>Don't have an account?</Text>

            <Pressable onPress={goToRegister}>
              <Text style={styles.registerLink}>Create account</Text>
            </Pressable>
          </View>

          {/* DEMO ACCOUNT */}

          <View style={styles.demoBox}>
            <View style={styles.demoIcon}>
              <Ionicons
                name='information-circle-outline'
                size={20}
                color={colors.primary}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.demoTitle}>Demo Patient</Text>

              <Text style={styles.demoText}>
                patient@gmail.com
                {'  •  '}
                123456
              </Text>
            </View>

            <Pressable
              accessibilityRole='button'
              onPress={() => {
                setEmail('patient@gmail.com');
                setPassword('123456');
              }}
              style={styles.demoUseButton}
            >
              <Text style={styles.demoUseText}>Use</Text>
            </Pressable>
          </View>

          {/* SECURITY */}

          <View style={styles.securityRow}>
            <Ionicons
              name='shield-checkmark-outline'
              size={17}
              color={colors.success}
            />

            <Text style={styles.securityText}>Secure healthcare access</Text>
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
    background: {
      flex: 1,
      overflow: 'hidden',
    },

    scroll: {
      flex: 1,
      width: '100%',
    },

    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 24,
    },

    decorCircleOne: {
      position: 'absolute',
      width: 440,
      height: 440,
      borderRadius: 220,
      backgroundColor: colors.primarySoft,
      top: -190,
      right: -110,
      opacity: 0.65,
    },

    decorCircleTwo: {
      position: 'absolute',
      width: 380,
      height: 380,
      borderRadius: 190,
      backgroundColor: colors.primarySoft,
      bottom: -180,
      left: -110,
      opacity: 0.5,
    },

    card: {
      maxWidth: 430,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 24,
      paddingHorizontal: 26,
      paddingVertical: 23,
      shadowColor: colors.shadow,
      shadowOpacity: 0.12,
      shadowRadius: 25,
      shadowOffset: { width: 0, height: 10 },
      elevation: 5,
    },

    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      marginBottom: 22,
    },

    brandContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },

    logoCircle: {
      width: 46,
      height: 46,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },

    brandName: {
      fontSize: 19,
      fontWeight: '800',
      color: colors.text,
    },

    brandSub: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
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

    welcomeSection: {
      alignItems: 'center',
      marginBottom: 23,
    },

    heroIcon: {
      width: 64,
      height: 64,
      borderRadius: 20,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },

    welcome: {
      fontSize: 27,
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.5,
      textAlign: 'center',
    },

    subtitle: {
      marginTop: 7,
      color: colors.textMuted,
      lineHeight: 21,
      fontSize: 14,
      textAlign: 'center',
    },

    label: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 7,
    },

    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 48,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 13,
      backgroundColor: colors.surfaceSecondary,
      marginBottom: 15,
      gap: 9,
    },

    input: {
      flex: 1,
      minWidth: 0,
      height: 46,
      color: colors.text,
      fontSize: 14,
      outlineStyle: 'none' as any,
    },

    eyeButton: {
      padding: 5,
    },

    optionsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 19,
    },

    rememberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },

    optionText: {
      color: colors.textMuted,
      fontSize: 13,
    },

    forgotText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
    },

    loginButton: {
      height: 48,
      borderRadius: 13,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      shadowColor: colors.shadow,
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
    },

    disabledButton: {
      opacity: 0.8,
    },

    loginText: {
      color: '#FFFFFF',
      fontWeight: '800',
      fontSize: 14,
      letterSpacing: 0.4,
    },

    registerRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'wrap',
      marginTop: 19,
      gap: 5,
    },

    registerNormal: {
      color: colors.textMuted,
      fontSize: 13,
    },

    registerLink: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '800',
    },

    demoBox: {
      marginTop: 18,
      minHeight: 58,
      borderRadius: 13,
      paddingHorizontal: 11,
      paddingVertical: 10,
      backgroundColor: colors.surfaceSecondary,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      borderWidth: 1,
      borderColor: colors.border,
    },

    demoIcon: {
      width: 34,
      height: 34,
      borderRadius: 11,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },

    demoTitle: {
      color: colors.text,
      fontSize: 12,
      fontWeight: '800',
    },

    demoText: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 3,
    },

    demoUseButton: {
      minHeight: 32,
      paddingHorizontal: 10,
      borderRadius: 8,
      backgroundColor: colors.primarySoft,
      justifyContent: 'center',
    },

    demoUseText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '800',
    },

    securityRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 17,
      paddingTop: 15,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 5,
    },

    securityText: {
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
