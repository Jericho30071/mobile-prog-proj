import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";

type TipCardProps = {
  id: number;
  title: string;
  description: string;
  category: string;
  savings: string;
  icon: string;
  color: string;
  bgColor: string;
  darkBgColor: string;
  isFavorite?: boolean;
  isDarkMode?: boolean;
  onFavoriteToggle?: (id: number) => void;
  onPress?: (id: number) => void;
};

export default function TipCard({
  id,
  title,
  description,
  category,
  savings,
  icon,
  color,
  bgColor,
  darkBgColor,
  isFavorite = false,
  isDarkMode = false,
  onFavoriteToggle,
  onPress,
}: TipCardProps) {
  const colors = {
    card: isDarkMode ? "#1e293b" : "#ffffff",
    text: isDarkMode ? "#f1f5f9" : "#0f172a",
    subtext: isDarkMode ? "#94a3b8" : "#64748b",
    border: isDarkMode ? "#334155" : "#e2e8f0",
    muted: isDarkMode ? "#334155" : "#f1f5f9",
  };

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => onPress?.(id)}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: isDarkMode ? darkBgColor : bgColor }]}>
        <Feather name={icon as any} size={24} color={color} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
            {title}
          </Text>
          <TouchableOpacity
            style={styles.favoriteBtn}
            onPress={() => onFavoriteToggle?.(id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={20}
              color="#ef4444"
            />
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.description, { color: colors.subtext }]} numberOfLines={3}>
          {description}
        </Text>
        
        <View style={styles.footer}>
          <View style={[styles.categoryTag, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Text style={[styles.categoryText, { color: colors.subtext }]}>{category}</Text>
          </View>
          <View style={[styles.savingsBadge, { backgroundColor: isDarkMode ? "#10b98130" : "#d1fae5" }]}>
            <Text style={styles.savingsText}>{savings}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  favoriteBtn: {
    padding: 4,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 11,
  },
  savingsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  savingsText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#10b981",
  },
});