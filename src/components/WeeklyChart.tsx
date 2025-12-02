import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { useTheme } from "../context/ThemeContext";

interface WeeklyData {
  day: string;
  kwh: number;
}

interface WeeklyChartProps {
  data: WeeklyData[];
}

/**
 * SVG-free weekly chart using plain Views.
 * Avoids react-native-svg dependency while keeping a clean visual.
 */
export const WeeklyChart: React.FC<WeeklyChartProps> = ({ data }) => {
  const { isDarkMode } = useTheme();

  const max = Math.max(1, ...data.map((d) => d.kwh));
  const gridColor = isDarkMode ? "#374151" : "#e5e7eb";
  const labelColor = isDarkMode ? "#9ca3af" : "#6b7280";
  const barColor = "#10b981";

  return (
    <View style={styles.container}>
      {/* Chart area with grid */}
      <View style={styles.chart}>
        {[0.25, 0.5, 0.75, 1].map((ratio, idx) => (
          <View
            key={idx}
            style={[
              styles.gridLine,
              { top: ratio * 130, backgroundColor: gridColor },
            ]}
          />
        ))}

        {/* Bars */}
        <View style={styles.barsRow}>
          {data.map((d, idx) => {
            const height = 20 + (100 * d.kwh) / max; // min height 20
            return (
              <View key={idx} style={styles.barWrap}>
                <View style={[styles.bar, { height, backgroundColor: barColor }]} />
              </View>
            );
          })}
        </View>
      </View>

      {/* Labels */}
      <View style={styles.labelsRow}>
        {data.map((d, idx) => (
          <Text key={idx} style={[styles.label, { color: labelColor }]}>
            {d.day}
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Stretch to the card width like in the reference UI
  container: { alignSelf: "stretch", width: "100%", height: 200 },
  chart: { height: 140, width: "100%", position: "relative" },
  gridLine: { position: "absolute", left: 0, right: 0, height: 1, opacity: 0.8 },
  barsRow: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  // Slightly wider bars with rounded ends to match the reference look
  barWrap: { width: 28, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: 14, borderRadius: 7 },
  labelsRow: {
    marginTop: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: { fontSize: 12, fontWeight: "500" },
});
