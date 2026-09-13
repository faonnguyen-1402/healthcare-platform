import React, { useEffect, useState } from 'react';

import { NavigationContainer } from '@react-navigation/native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/SplashScreen';

import LoginScreen from '../screens/LoginScreen';

import RegisterScreen from '../screens/RegisterScreen';

import HomeScreen from '../screens/HomeScreen';

import DoctorListScreen from '../screens/DoctorListScreen';

import DoctorDetailScreen from '../screens/DoctorDetailScreen';

import BookingScreen from '../screens/BookingScreen';

import MyAppointmentsScreen from '../screens/MyAppointmentsScreen';

import MedicalHistoryScreen from '../screens/MedicalHistoryScreen';

import NotificationsScreen from '../screens/NotificationsScreen';

import ProfileScreen from '../screens/ProfileScreen';

import { getToken } from '../storage/authStorage';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const [loading, setLoading] = useState(true);

  const [initialRoute, setInitialRoute] = useState('Login');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await getToken();

        if (token) {
          setInitialRoute('Home');
        } else {
          setInitialRoute('Login');
        }
      } catch (error) {
        console.log('CHECK AUTH ERROR:', error);

        setInitialRoute('Login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute as any}
        screenOptions={{
          headerShown: false,

          animation: 'slide_from_right',

          contentStyle: {
            backgroundColor: '#F5F8FB',
          },
        }}
      >
        <Stack.Screen name='Login' component={LoginScreen} />

        <Stack.Screen name='Register' component={RegisterScreen} />

        <Stack.Screen name='Home' component={HomeScreen} />

        <Stack.Screen name='Doctors' component={DoctorListScreen} />

        <Stack.Screen name='DoctorDetail' component={DoctorDetailScreen} />

        <Stack.Screen name='Booking' component={BookingScreen} />

        <Stack.Screen name='Appointments' component={MyAppointmentsScreen} />

        <Stack.Screen name='MedicalHistory' component={MedicalHistoryScreen} />

        <Stack.Screen name='Notifications' component={NotificationsScreen} />

        <Stack.Screen name='Profile' component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
