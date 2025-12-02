import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// add types so icon names match Ionicons' allowed values
type IconName = React.ComponentProps<typeof Ionicons>["name"];
type NotificationItem = {
  id: number;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  icon: IconName;
  color: string;
};

type Props = { isDarkMode?: boolean; navigation: any };

export default function NotificationScreen({
  isDarkMode = false,
  navigation,
}: Props) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 1,
      title: "High Energy Usage Alert",
      message: "Your energy usage exceeded 80%",
      timestamp: "2 hours ago",
      read: false,
      icon: "warning-outline",
      color: "#ef4444",
    },
    {
      id: 2,
      title: "Energy Savings Goal Reached",
      message: "You've saved 12% energy this week",
      timestamp: "1 day ago",
      read: true,
      icon: "checkmark-circle-outline",
      color: "#10b981",
    },
  ]);

  const colors = {
    bg: isDarkMode ? "#111827" : "#F5F7FA",
    text: isDarkMode ? "#F8FAFC" : "#0F172A",
    subtext: isDarkMode ? "#9CA3AF" : "#64748B",
    card: isDarkMode ? "#1E293B" : "#FFFFFF",
  };

  const markAsRead = (id: number) =>
    setNotifications((prev) => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const deleteNotification = (id: number) =>
    setNotifications((prev) => prev.filter(n => n.id !== id));

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#10b981" />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Notifications
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={64} color="#ccc" />
            <Text style={[styles.emptyText, { color: colors.text }]}>
              No notifications
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.subtext }]}>
              You're all caught up!
            </Text>
          </View>
        ) : (
          notifications.map((notif) => (
            <View
              key={notif.id}
              style={[
                styles.notificationCard,
                {
                  backgroundColor: colors.card,
                  borderLeftColor: notif.color,
                  opacity: notif.read ? 0.75 : 1,
                },
              ]}
            >
              <View style={styles.notifContent}>
                <View style={[styles.notifIcon, { backgroundColor: `${notif.color}20` }]}>
                  <Ionicons name={notif.icon} size={20} color={notif.color} />
                </View>

                <View style={styles.notifText}>
                  <Text
                    style={[
                      styles.notifTitle,
                      { color: colors.text, fontWeight: notif.read ? "400" : "600" },
                    ]}
                  >
                    {notif.title}
                  </Text>
                  <Text style={[styles.notifMessage, { color: colors.subtext }]}>
                    {notif.message}
                  </Text>
                  <Text style={[styles.notifTime, { color: colors.subtext }]}>
                    {notif.timestamp}
                  </Text>
                </View>
              </View>

              <View style={styles.notifActions}>
                {!notif.read && (
                  <TouchableOpacity onPress={() => markAsRead(notif.id)} style={styles.actionBtn}>
                    <Ionicons name="checkmark" size={18} color="#10b981" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => deleteNotification(notif.id)} style={styles.actionBtn}>
                  <Ionicons name="close" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  scrollContent: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 30 },
  notificationCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  notifContent: { flex: 1, flexDirection: "row", alignItems: "flex-start" },
  notifIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: "center", alignItems: "center", marginRight: 12 },
  notifText: { flex: 1 },
  notifTitle: { fontSize: 15, marginBottom: 4 },
  notifMessage: { fontSize: 13, marginBottom: 6 },
  notifTime: { fontSize: 12 },
  notifActions: { flexDirection: "row", gap: 8 },
  actionBtn: { padding: 6 },
  emptyState: { alignItems: "center", justifyContent: "center", marginTop: 100 },
  emptyText: { fontSize: 18, fontWeight: "600", marginTop: 16 },
  emptySubtext: { fontSize: 14, marginTop: 6 },
});