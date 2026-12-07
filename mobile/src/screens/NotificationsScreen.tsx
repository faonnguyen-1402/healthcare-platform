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
import { useAppTheme, ThemeColors } from '../theme/ThemeContext';

interface NotificationItem {
  id: number;
  userId: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsScreen({ navigation }: any) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);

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
    if (notification.isRead) return;

    try {
      await API.put(`/notifications/${notification.id}/read`);

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id ? { ...item, isRead: true } : item,
        ),
      );
    } catch (error: any) {
      console.log('MARK READ ERROR:', error?.response?.data || error.message);
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);

      const user = await getUser();

      if (!user) return;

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
          <ActivityIndicator size='large' color={colors.primary} />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : error ? (
        <View style={styles.emptyCard}>
          <Ionicons
            name='alert-circle-outline'
            size={52}
            color={colors.primary}
          />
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
                size={28}
                color={colors.primary}
              />
            </View>

            <View style={styles.summaryInfo}>
              <Text style={styles.summaryTitle}>{unreadCount} unread</Text>
              <Text style={styles.summarySubtitle}>
                {notifications.length} notifications in total
              </Text>
            </View>

            <View style={styles.summaryActions}>
              <Pressable
                accessibilityRole='button'
                accessibilityLabel='Refresh notifications'
                style={styles.refreshButton}
                onPress={loadNotifications}
              >
                <Ionicons
                  name='refresh-outline'
                  size={21}
                  color={colors.primary}
                />
              </Pressable>

              {unreadCount > 0 && (
                <Pressable
                  style={[styles.markAllButton, markingAll && { opacity: 0.6 }]}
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
          </View>

          {notifications.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.largeIcon}>
                <Ionicons
                  name='notifications-off-outline'
                  size={42}
                  color={colors.primary}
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
                  style={({ pressed }) => [
                    styles.notificationCard,
                    !item.isRead && styles.notificationUnread,
                    pressed && { opacity: 0.8 },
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
                      size={24}
                      color={item.isRead ? colors.textMuted : colors.primary}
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
                      <Ionicons
                        name='time-outline'
                        size={15}
                        color={colors.textMuted}
                      />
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

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    center: {
      minHeight: 350,
      alignItems: 'center',
      justifyContent: 'center',
    },
    loadingText: {
      marginTop: 13,
      color: colors.textMuted,
      fontSize: 14,
    },
    summaryCard: {
      minHeight: 95,
      padding: 18,
      borderRadius: 18,
      backgroundColor: colors.primarySoft,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
      gap: 13,
      flexWrap: 'wrap',
    },
    summaryIcon: {
      width: 54,
      height: 54,
      borderRadius: 17,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    summaryInfo: { flex: 1, minWidth: 130 },
    summaryTitle: { color: colors.text, fontSize: 22, fontWeight: '800' },
    summarySubtitle: { color: colors.textMuted, fontSize: 13, marginTop: 4 },
    summaryActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    refreshButton: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    markAllButton: {
      minHeight: 42,
      borderRadius: 12,
      paddingHorizontal: 14,
      backgroundColor: '#0756B8',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    markAllText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },

    list: { gap: 12 },

    notificationCard: {
      minHeight: 105,
      backgroundColor: colors.surface,
      borderRadius: 17,
      padding: 16,
      flexDirection: 'row',
      gap: 13,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOpacity: 0.04,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
    },
    notificationUnread: {
      borderColor: colors.primary,
      backgroundColor: colors.surfaceSecondary,
    },
    notificationIcon: {
      width: 48,
      height: 48,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    notificationIconUnread: { backgroundColor: colors.primarySoft },
    notificationIconRead: { backgroundColor: colors.surfaceSecondary },
    notificationContent: { flex: 1, minWidth: 0 },
    notificationTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      flexWrap: 'wrap',
    },
    notificationTitle: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: '700',
    },
    notificationTitleUnread: { color: colors.text, fontWeight: '800' },
    unreadBadge: {
      backgroundColor: '#0756B8',
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    unreadBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
    message: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 22,
      marginTop: 7,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 9,
    },
    dateText: { color: colors.textMuted, fontSize: 12 },
    tapText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '700',
      marginTop: 7,
    },

    emptyCard: {
      minHeight: 350,
      borderRadius: 20,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 25,
      borderWidth: 1,
      borderColor: colors.border,
    },
    largeIcon: {
      width: 80,
      height: 80,
      borderRadius: 25,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
      marginTop: 17,
    },
    emptyText: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 22,
      textAlign: 'center',
      maxWidth: 380,
      marginTop: 7,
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
