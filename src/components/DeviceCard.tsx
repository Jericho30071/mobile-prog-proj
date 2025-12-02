import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Switch } from "react-native";
import { Feather } from "@expo/vector-icons";

type DeviceType = "lights" | "ac" | "tv" | "refrigerator" | "washing" | "microwave" | "fan" | "heater";

type DeviceCardProps = {
  id: number;
  name: string;
  type: DeviceType;
  isOn: boolean;
  consumption: string;
  room: string;
  efficiency?: number;
  isDarkMode?: boolean;
  onToggle: (id: number) => void;
  onPress?: (id: number) => void;
};

const deviceIcons: Record<DeviceType, React.ComponentProps<typeof Feather>["name"]> = {
  lights: "sun",
  ac: "wind",
  tv: "monitor",
  refrigerator: "thermometer",
  washing: "refresh-ccw",
  microwave: "box",
  fan: "wind",
  heater: "thermometer",
};

const deviceColors: Record<DeviceType, string> = {
  lights: "#eab308",
  ac: "#3b82f6",
  tv: "#8b5cf6",
  refrigerator: "#06b6d4",
  washing: "#10b981",
  microwave: "#f97316",
  fan: "#6366f1",
  heater: "#ef4444",
};

export default function DeviceCard({
  id,
  name,
  type,
  isOn,
  consumption,
  room,
  efficiency = 85,
  isDarkMode = false,
  onToggle,
  onPress,
}: DeviceCardProps) {
  const colors = {
    card: isDarkMode ? "#1e293b" : "#ffffff",
    text: isDarkMode ? "#f1f5f9" : "#0f172a",
    subtext: isDarkMode ? "#94a3b8" : "#64748b",
    border: isDarkMode ? "#334155" : "#e2e8f0",
  };

  const iconColor = deviceColors[type] || "#10b981";
  const iconBg = isDarkMode ? `${iconColor}30` : `${iconColor}20`;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => onPress?.(id)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
          <Feather name={deviceIcons[type]} size={22} color={iconColor} />
        </View>
        <Switch
          value={isOn}
          onValueChange={() => onToggle(id)}
          trackColor={{ false: colors.border, true: "#86efac" }}
          thumbColor={isOn ? "#10b981" : "#94a3b8"}
        />
      </View>

      <Text style={[styles.deviceName, { color: colors.text }]} numberOfLines={1}>
        {name}
      </Text>
      <Text style={[styles.roomName, { color: colors.subtext }]}>{room}</Text>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Feather name="zap" size={12} color={colors.subtext} />
          <Text style={[styles.statText, { color: colors.subtext }]}>{consumption}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: isOn ? "#d1fae5" : colors.border }]}>
          <View style={[styles.statusDot, { backgroundColor: isOn ? "#10b981" : "#94a3b8" }]} />
          <Text style={[styles.statusText, { color: isOn ? "#059669" : colors.subtext }]}>
            {isOn ? "On" : "Off"}
          </Text>
        </View>
      </View>

      {/* Efficiency Bar */}
      <View style={styles.efficiencyContainer}>
        <View style={styles.efficiencyHeader}>
          <Text style={[styles.efficiencyLabel, { color: colors.subtext }]}>Efficiency</Text>
          <Text style={[styles.efficiencyValue, { color: colors.text }]}>{efficiency}%</Text>
        </View>
        <View style={[styles.efficiencyBar, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.efficiencyFill,
              {
                width: `${efficiency}%`,
                backgroundColor: efficiency >= 80 ? "#10b981" : efficiency >= 60 ? "#eab308" : "#ef4444",
              },
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  deviceName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  roomName: {
    fontSize: 13,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    fontSize: 12,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "500",
  },
  efficiencyContainer: {
    marginTop: 4,
  },
  efficiencyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  efficiencyLabel: {
    fontSize: 11,
  },
  efficiencyValue: {
    fontSize: 11,
    fontWeight: "600",
  },
  efficiencyBar: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  efficiencyFill: {
    height: "100%",
    borderRadius: 2,
  },
});