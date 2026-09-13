import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import PatientLayout from '../components/PatientLayout';

import API from '../services/api';

import { getUser } from '../storage/authStorage';

interface NotificationItem {
  id: number;

  userId: number;

  message: string;

  isRead: boolean;

  createdAt: string;
}

export default function NotificationsScreen({ navigation }: any) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = async () => {
    try {
      setLoading(true);

      setError('');

      const user = await getUser();

      if (!user) {
        setError('User information not found.');

        return;
      }

      const response = await API.get(`/notifications/user/${user.id}`);

      setNotifications(response.data || []);
    } catch (error: any) {
      console.log(
        'NOTIFICATION ERROR:',
        error?.response?.data || error.message,
      );

      setError(
        error?.response?.data?.message || 'Unable to load notifications.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const markAsRead = async (notification: NotificationItem) => {
    if (notification.isRead) {
      return;
    }

    try {
      await API.put(`/notifications/${notification.id}/read`);

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? {
                ...item,

                isRead: true,
              }
            : item,
        ),
      );
    } catch (error: any) {
      console.log('MARK READ ERROR:', error?.response?.data || error.message);
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) {
      return;
    }

    try {
      setMarkingAll(true);

      const user = await getUser();

      if (!user) {
        return;
      }

      await API.put(`/notifications/user/${user.id}/read-all`);

      setNotifications((current) =>
        current.map((item) => ({
          ...item,

          isRead: true,
        })),
      );
    } catch (error: any) {
      console.log('MARK ALL ERROR:', error?.response?.data || error.message);
    } finally {
      setMarkingAll(false);
    }
  };

  const formatDate = (value: string) => {
    try {
      return new Date(value).toLocaleString('vi-VN', {
        day: '2-digit',

        month: '2-digit',

        year: 'numeric',

        hour: '2-digit',

        minute: '2-digit',
      });
    } catch {
      return value;
    }
  };

  return (
    <PatientLayout
      navigation={navigation}
      title='Notifications'
      subtitle='Appointment updates and healthcare information'
    >
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size='large' color='#0087E8' />

          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : error ? (
        <View style={styles.emptyCard}>
          <Ionicons name='alert-circle-outline' size={52} color='#0087E8' />

          <Text style={styles.emptyTitle}>Unable to load notifications</Text>

          <Text style={styles.emptyText}>{error}</Text>

          <Pressable style={styles.retryButton} onPress={loadNotifications}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons
                name='notifications-outline'
                size={32}
                color='#0087E8'
              />
            </View>

            <View style={styles.summaryInfo}>
              <Text style={styles.summaryTitle}>{unreadCount} unread</Text>

              <Text style={styles.summarySubtitle}>
                {notifications.length} notifications in total
              </Text>
            </View>

            {unreadCount > 0 && (
              <Pressable
                style={styles.markAllButton}
                onPress={markAllAsRead}
                disabled={markingAll}
              >
                <Ionicons
                  name='checkmark-done-outline'
                  size={19}
                  color='#FFFFFF'
                />

                <Text style={styles.markAllText}>
                  {markingAll ? 'Updating...' : 'Mark all read'}
                </Text>
              </Pressable>
            )}
          </View>

          {notifications.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.largeIcon}>
                <Ionicons
                  name='notifications-off-outline'
                  size={50}
                  color='#0087E8'
                />
              </View>

              <Text style={styles.emptyTitle}>No notifications</Text>

              <Text style={styles.emptyText}>
                Appointment and healthcare updates will appear here.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {notifications.map((item) => (
                <Pressable
                  key={item.id}
                  style={[
                    styles.notificationCard,

                    !item.isRead && styles.notificationUnread,
                  ]}
                  onPress={() => markAsRead(item)}
                >
                  <View
                    style={[
                      styles.notificationIcon,

                      !item.isRead
                        ? styles.notificationIconUnread
                        : styles.notificationIconRead,
                    ]}
                  >
                    <Ionicons
                      name={
                        item.isRead ? 'notifications-outline' : 'notifications'
                      }
                      size={26}
                      color={item.isRead ? '#7E8A95' : '#0087E8'}
                    />
                  </View>

                  <View style={styles.notificationContent}>
                    <View style={styles.notificationTop}>
                      <Text
                        style={[
                          styles.notificationTitle,

                          !item.isRead && styles.notificationTitleUnread,
                        ]}
                      >
                        Healthcare Notification
                      </Text>

                      {!item.isRead && (
                        <View style={styles.unreadBadge}>
                          <Text style={styles.unreadBadgeText}>NEW</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.message}>{item.message}</Text>

                    <View style={styles.dateRow}>
                      <Ionicons name='time-outline' size={15} color='#909BA5' />

                      <Text style={styles.dateText}>
                        {formatDate(item.createdAt)}
                      </Text>
                    </View>

                    {!item.isRead && (
                      <Text style={styles.tapText}>Click to mark as read</Text>
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </PatientLayout>
  );
}

const styles = StyleSheet.create({
  center: {
    minHeight: 450,

    alignItems: 'center',

    justifyContent: 'center',
  },

  loadingText: {
    marginTop: 13,

    color: '#788691',

    fontSize: 16,
  },

  summaryCard: {
    minHeight: 115,

    padding: 22,

    borderRadius: 24,

    backgroundColor: '#EAF6FF',

    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 22,

    gap: 15,
  },

  summaryIcon: {
    width: 64,

    height: 64,

    borderRadius: 20,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  summaryInfo: {
    flex: 1,
  },

  summaryTitle: {
    color: '#20303D',

    fontSize: 24,

    fontWeight: '800',
  },

  summarySubtitle: {
    color: '#74828E',

    fontSize: 15,

    marginTop: 4,
  },

  markAllButton: {
    minHeight: 48,

    borderRadius: 24,

    paddingHorizontal: 18,

    backgroundColor: '#0087E8',

    flexDirection: 'row',

    alignItems: 'center',

    gap: 7,
  },

  markAllText: {
    color: '#FFFFFF',

    fontSize: 14,

    fontWeight: '800',
  },

  list: {
    gap: 14,
  },

  notificationCard: {
    minHeight: 120,

    backgroundColor: '#FFFFFF',

    borderRadius: 22,

    padding: 20,

    flexDirection: 'row',

    gap: 15,

    borderWidth: 1,

    borderColor: '#EBEFF2',

    shadowColor: '#1B3045',

    shadowOpacity: 0.04,

    shadowRadius: 8,

    shadowOffset: {
      width: 0,

      height: 4,
    },
  },

  notificationUnread: {
    borderColor: '#B9DFF7',

    backgroundColor: '#FBFDFF',
  },

  notificationIcon: {
    width: 56,

    height: 56,

    borderRadius: 18,

    alignItems: 'center',

    justifyContent: 'center',
  },

  notificationIconUnread: {
    backgroundColor: '#EAF6FF',
  },

  notificationIconRead: {
    backgroundColor: '#F2F4F5',
  },

  notificationContent: {
    flex: 1,
  },

  notificationTop: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: 10,
  },

  notificationTitle: {
    color: '#53616C',

    fontSize: 16,

    fontWeight: '700',
  },

  notificationTitleUnread: {
    color: '#24313C',

    fontWeight: '800',
  },

  unreadBadge: {
    backgroundColor: '#0087E8',

    borderRadius: 10,

    paddingHorizontal: 8,

    paddingVertical: 4,
  },

  unreadBadgeText: {
    color: '#FFFFFF',

    fontSize: 9,

    fontWeight: '900',
  },

  message: {
    color: '#566571',

    fontSize: 16,

    lineHeight: 25,

    marginTop: 8,
  },

  dateRow: {
    flexDirection: 'row',

    alignItems: 'center',

    gap: 5,

    marginTop: 11,
  },

  dateText: {
    color: '#909BA5',

    fontSize: 13,
  },

  tapText: {
    color: '#0087E8',

    fontSize: 12,

    fontWeight: '700',

    marginTop: 8,
  },

  emptyCard: {
    minHeight: 420,

    borderRadius: 25,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',

    justifyContent: 'center',

    padding: 30,
  },

  largeIcon: {
    width: 94,

    height: 94,

    borderRadius: 30,

    backgroundColor: '#EAF6FF',

    alignItems: 'center',

    justifyContent: 'center',
  },

  emptyTitle: {
    color: '#26333F',

    fontSize: 23,

    fontWeight: '800',

    marginTop: 17,
  },

  emptyText: {
    color: '#83909B',

    fontSize: 15,

    lineHeight: 23,

    textAlign: 'center',

    maxWidth: 380,

    marginTop: 7,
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
