import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface ProgressRingProps {
  percentage: number;
  size?: number; // used as bar width
  strokeWidth?: number; // used as bar height/2
  color?: string;
  backgroundColor?: string;
}

/**
 * SVG-free progress visual to avoid react-native-svg dependency issues.
 * Renders a clean pill-shaped progress bar with a percentage label.
 */
export const ProgressRing: React.FC<ProgressRingProps> = ({
  percentage,
  size = 200,
  strokeWidth = 14,
  color = "#34d399",
  backgroundColor = "rgba(255,255,255,0.25)",
}) => {
  const width = Math.max(140, size);
  const height = Math.max(8, Math.floor(strokeWidth * 1.8));
  const pct = Math.max(0, Math.min(100, Math.round(percentage)));

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.barBackground,
          { width, height, backgroundColor, borderRadius: height / 2 },
        ]}
      >
        <View
          style={[
            styles.barFill,
            {
              width: (width * pct) / 100,
              height,
              backgroundColor: color,
              borderRadius: height / 2,
            },
          ]}
        />
      </View>

      <View style={styles.labelWrap}>
        <Text style={styles.percentText}>{pct}%</Text>
        <Text style={styles.usedText}>Used Today</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center" },
  barBackground: {
    overflow: "hidden",
  },
  barFill: {},
  labelWrap: { position: "absolute", alignItems: "center" },
  percentText: { fontSize: 28, color: "#fff", fontWeight: "bold" },
  usedText: { marginTop: 2, fontSize: 12, color: "rgba(255,255,255,0.85)" },
});
