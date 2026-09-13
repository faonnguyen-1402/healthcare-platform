import React, { useEffect, useState } from 'react';

import {
  View,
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

export default function LoginScreen({ navigation, route }: any) {
  const { width } = useWindowDimensions();

  const [email, setEmail] = useState('patient@gmail.com');

  const [password, setPassword] = useState('123456');

  const [showPassword, setShowPassword] = useState(false);

  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);

  const cardWidth = width >= 1000 ? 430 : width >= 600 ? 440 : '92%';

  /*
   * Nếu vừa đăng ký xong,
   * RegisterScreen gửi email
   * trở lại Login.
   */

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

      /*
       * Patient Portal chỉ cho
       * tài khoản PATIENT đăng nhập.
       */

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

        routes: [
          {
            name: 'Home',
          },
        ],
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
      colors={['#F7FBFF', '#FFFDF8', '#F9F5EC']}
      style={styles.background}
    >
      <View style={styles.decorCircleOne} />

      <View style={styles.decorCircleTwo} />

      <View
        style={[
          styles.card,

          {
            width: cardWidth as any,
          },
        ]}
      >
        {/* =========================
            BRAND
        ========================= */}

        <View style={styles.brandContainer}>
          <LinearGradient
            colors={['#0087E8', '#0066CC']}
            style={styles.logoCircle}
          >
            <Ionicons name='medical' size={30} color='#fff' />
          </LinearGradient>

          <View>
            <Text style={styles.brandName}>HealthCare</Text>

            <Text style={styles.brandSub}>Appointment Portal</Text>
          </View>
        </View>

        {/* =========================
            WELCOME
        ========================= */}

        <Text style={styles.welcome}>Welcome back</Text>

        <Text style={styles.subtitle}>
          Sign in to manage your healthcare appointments.
        </Text>

        <View style={styles.heroIcon}>
          <Ionicons name='heart-outline' size={45} color='#0087E8' />
        </View>

        {/* =========================
            EMAIL
        ========================= */}

        <Text style={styles.label}>Email address</Text>

        <View style={styles.inputWrapper}>
          <Ionicons name='mail-outline' size={20} color='#7C8794' />

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder='name@example.com'
            placeholderTextColor='#9DA6AF'
            autoCapitalize='none'
            autoCorrect={false}
            keyboardType='email-address'
            style={styles.input}
          />
        </View>

        {/* =========================
            PASSWORD
        ========================= */}

        <Text style={styles.label}>Password</Text>

        <View style={styles.inputWrapper}>
          <Ionicons name='lock-closed-outline' size={20} color='#7C8794' />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder='Enter password'
            placeholderTextColor='#9DA6AF'
            secureTextEntry={!showPassword}
            autoCapitalize='none'
            style={styles.input}
            onSubmitEditing={login}
          />

          <Pressable
            style={styles.eyeButton}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={21}
              color='#7C8794'
            />
          </Pressable>
        </View>

        {/* =========================
            OPTIONS
        ========================= */}

        <View style={styles.optionsRow}>
          <Pressable
            style={styles.rememberRow}
            onPress={() => setRememberMe(!rememberMe)}
          >
            <Ionicons
              name={rememberMe ? 'checkbox' : 'square-outline'}
              size={19}
              color='#0087E8'
            />

            <Text style={styles.optionText}>Remember me</Text>
          </Pressable>

          <Pressable onPress={forgotPassword}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </Pressable>
        </View>

        {/* =========================
            LOGIN BUTTON
        ========================= */}

        <Pressable
          onPress={login}
          disabled={loading}
          style={loading ? styles.disabledButton : undefined}
        >
          <LinearGradient
            colors={loading ? ['#D2D5D8', '#C3C7CA'] : ['#F6C85F', '#EFAE35']}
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

                <Ionicons name='arrow-forward' size={19} color='#fff' />
              </>
            )}
          </LinearGradient>
        </Pressable>

        {/* =========================
            REGISTER
        ========================= */}

        <View style={styles.registerRow}>
          <Text style={styles.registerNormal}>Don't have an account?</Text>

          <Pressable onPress={goToRegister}>
            <Text style={styles.registerLink}>Create account</Text>
          </Pressable>
        </View>

        {/* =========================
            DEMO ACCOUNT
        ========================= */}

        <View style={styles.demoBox}>
          <View style={styles.demoIcon}>
            <Ionicons
              name='information-circle-outline'
              size={19}
              color='#0087E8'
            />
          </View>

          <View
            style={{
              flex: 1,
            }}
          >
            <Text style={styles.demoTitle}>Demo Patient</Text>

            <Text style={styles.demoText}>
              patient@gmail.com
              {'  •  '}
              123456
            </Text>
          </View>
        </View>

        {/* =========================
            SECURITY
        ========================= */}

        <View style={styles.securityRow}>
          <Ionicons name='shield-checkmark-outline' size={16} color='#18A66A' />

          <Text style={styles.securityText}>Secure healthcare access</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,

    alignItems: 'center',

    justifyContent: 'center',

    padding: 20,

    overflow: 'hidden',
  },

  decorCircleOne: {
    position: 'absolute',

    width: 420,

    height: 420,

    borderRadius: 210,

    backgroundColor: 'rgba(0,135,232,0.05)',

    top: -170,

    right: -100,
  },

  decorCircleTwo: {
    position: 'absolute',

    width: 360,

    height: 360,

    borderRadius: 180,

    backgroundColor: 'rgba(239,174,53,0.06)',

    bottom: -160,

    left: -100,
  },

  card: {
    maxWidth: 460,

    backgroundColor: '#FFFFFF',

    borderRadius: 30,

    paddingHorizontal: 34,

    paddingVertical: 30,

    shadowColor: '#0F2740',

    shadowOpacity: 0.1,

    shadowRadius: 30,

    shadowOffset: {
      width: 0,

      height: 12,
    },

    elevation: 8,
  },

  brandContainer: {
    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 26,
  },

  logoCircle: {
    width: 52,

    height: 52,

    borderRadius: 17,

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: 13,
  },

  brandName: {
    fontSize: 19,

    fontWeight: '800',

    color: '#18212A',
  },

  brandSub: {
    color: '#7D8994',

    fontSize: 12,

    marginTop: 2,
  },

  welcome: {
    fontSize: 31,

    fontWeight: '800',

    color: '#15202B',
  },

  subtitle: {
    marginTop: 8,

    color: '#71808E',

    lineHeight: 21,

    fontSize: 14,

    marginBottom: 21,
  },

  heroIcon: {
    alignSelf: 'center',

    width: 82,

    height: 82,

    borderRadius: 27,

    backgroundColor: '#ECF7FF',

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: 23,
  },

  label: {
    color: '#36414C',

    fontSize: 13,

    fontWeight: '700',

    marginBottom: 7,
  },

  inputWrapper: {
    flexDirection: 'row',

    alignItems: 'center',

    height: 54,

    borderWidth: 1,

    borderColor: '#E3E8ED',

    borderRadius: 16,

    paddingHorizontal: 15,

    backgroundColor: '#FBFCFD',

    marginBottom: 17,

    gap: 9,
  },

  input: {
    flex: 1,

    height: '100%',

    color: '#27333E',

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

    marginBottom: 21,
  },

  rememberRow: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 6,
  },

  optionText: {
    color: '#6F7B87',

    fontSize: 12,
  },

  forgotText: {
    color: '#0087E8',

    fontSize: 12,

    fontWeight: '700',
  },

  loginButton: {
    height: 54,

    borderRadius: 27,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 9,

    shadowColor: '#EFAE35',

    shadowOpacity: 0.22,

    shadowRadius: 10,

    shadowOffset: {
      width: 0,

      height: 5,
    },
  },

  disabledButton: {
    opacity: 0.8,
  },

  loginText: {
    color: '#fff',

    fontWeight: '800',

    fontSize: 14,

    letterSpacing: 0.5,
  },

  registerRow: {
    flexDirection: 'row',

    justifyContent: 'center',

    flexWrap: 'wrap',

    marginTop: 22,

    gap: 5,
  },

  registerNormal: {
    color: '#7B8792',

    fontSize: 13,
  },

  registerLink: {
    color: '#0087E8',

    fontSize: 13,

    fontWeight: '800',
  },

  demoBox: {
    marginTop: 20,

    minHeight: 57,

    borderRadius: 15,

    paddingHorizontal: 13,

    paddingVertical: 10,

    backgroundColor: '#F4F9FD',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 9,
  },

  demoIcon: {
    width: 34,

    height: 34,

    borderRadius: 11,

    backgroundColor: '#E3F3FF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  demoTitle: {
    color: '#35424D',

    fontSize: 11,

    fontWeight: '800',
  },

  demoText: {
    color: '#75828D',

    fontSize: 11,

    marginTop: 2,
  },

  securityRow: {
    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    marginTop: 18,

    paddingTop: 17,

    borderTopWidth: 1,

    borderTopColor: '#EEF1F3',

    gap: 5,
  },

  securityText: {
    color: '#7F8B96',

    fontSize: 11,
  },
});
