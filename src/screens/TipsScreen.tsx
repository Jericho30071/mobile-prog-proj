import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { Feather, MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Props = {
  isDarkMode?: boolean;
};

// Tips data
const tips = [
  {
    id: 1,
    title: "Unplug devices when not in use",
    description: "Electronics continue to draw power even when turned off. Unplug chargers, TVs, and other devices to save energy.",
    category: "Basic",
    savings: "Up to 10%",
    icon: "zap",
    color: "#3b82f6",
    bgColor: "#dbeafe",
    darkBgColor: "#3b82f630",
  },
  {
    id: 2,
    title: "Use LED bulbs",
    description: "Replace incandescent bulbs with LED lights. They use 80% less energy and last 25 times longer.",
    category: "Lighting",
    savings: "Up to 80%",
    icon: "sun",
    color: "#eab308",
    bgColor: "#fef9c3",
    darkBgColor: "#eab30830",
  },
  {
    id: 3,
    title: "Optimize your thermostat",
    description: "Set your thermostat to 68°F in winter and 78°F in summer. Use a programmable thermostat for automatic control.",
    category: "Heating & Cooling",
    savings: "Up to 23%",
    icon: "thermometer",
    color: "#ef4444",
    bgColor: "#fee2e2",
    darkBgColor: "#ef444430",
  },
  {
    id: 4,
    title: "Wash clothes in cold water",
    description: "About 90% of the energy used by washing machines goes to heating water. Cold water works just as well for most loads.",
    category: "Appliances",
    savings: "Up to 90%",
    icon: "droplet",
    color: "#06b6d4",
    bgColor: "#cffafe",
    darkBgColor: "#06b6d430",
  },
  {
    id: 5,
    title: "Use natural light during the day",
    description: "Open curtains and blinds to let natural light in. This reduces the need for artificial lighting.",
    category: "Lighting",
    savings: "Up to 15%",
    icon: "sunrise",
    color: "#f97316",
    bgColor: "#ffedd5",
    darkBgColor: "#f9731630",
  },
  {
    id: 6,
    title: "Seal air leaks",
    description: "Check for drafts around windows and doors. Use weatherstripping or caulk to seal gaps and cracks.",
    category: "Insulation",
    savings: "Up to 20%",
    icon: "wind",
    color: "#10b981",
    bgColor: "#d1fae5",
    darkBgColor: "#10b98130",
  },
  {
    id: 7,
    title: "Use power strips",
    description: "Plug multiple devices into power strips and turn them off when not in use to eliminate phantom loads.",
    category: "Basic",
    savings: "Up to 5%",
    icon: "battery-charging",
    color: "#8b5cf6",
    bgColor: "#ede9fe",
    darkBgColor: "#8b5cf630",
  },
  {
    id: 8,
    title: "Time your appliance usage",
    description: "Run dishwashers and washing machines during off-peak hours when electricity rates are lower.",
    category: "Timing",
    savings: "Up to 30%",
    icon: "clock",
    color: "#6366f1",
    bgColor: "#e0e7ff",
    darkBgColor: "#6366f130",
  },
];

const categories = ["All", "Favorites", "Basic", "Lighting", "Heating & Cooling", "Appliances", "Insulation", "Timing"];

// Leaderboard data
const leaderboard = [
  { name: "EcoWarrior_42", points: 1250, rank: 1 },
  { name: "GreenThumb_99", points: 1180, rank: 2 },
  { name: "SaverMax", points: 1120, rank: 3 },
  { name: "You", points: 985, rank: 23 },
];

// Projections data
const projectionData = [
  { month: "Jan", current: 4500, projected: 3800 },
  { month: "Feb", current: 4200, projected: 3500 },
  { month: "Mar", current: 4800, projected: 3900 },
  { month: "Apr", current: 4100, projected: 3300 },
  { month: "May", current: 4600, projected: 3700 },
  { month: "Jun", current: 5000, projected: 4000 },
];

export default function TipsScreen({ isDarkMode = false }: Props) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeView, setActiveView] = useState<"tips" | "projections" | "community">("tips");
  const [favorites, setFavorites] = useState<number[]>([]);
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  // Load favorites from storage
  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem("favoriteTips");
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch {}
  };

  const toggleFavorite = async (tipId: number) => {
    try {
      let newFavorites: number[];
      if (favorites.includes(tipId)) {
        newFavorites = favorites.filter((id) => id !== tipId);
      } else {
        newFavorites = [...favorites, tipId];
      }
      setFavorites(newFavorites);
      await AsyncStorage.setItem("favoriteTips", JSON.stringify(newFavorites));
    } catch {}
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Animate on view change
  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(20);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [activeView]);

  const colors = {
    bg: isDarkMode ? "#0f172a" : "#f8fafc",
    card: isDarkMode ? "#1e293b" : "#ffffff",
    text: isDarkMode ? "#f1f5f9" : "#0f172a",
    subtext: isDarkMode ? "#94a3b8" : "#64748b",
    border: isDarkMode ? "#334155" : "#e2e8f0",
    muted: isDarkMode ? "#334155" : "#f1f5f9",
  };

  const filteredTips = selectedCategory === "All" 
    ? tips 
    : selectedCategory === "Favorites"
    ? tips.filter((tip) => favorites.includes(tip.id))
    : tips.filter((tip) => tip.category === selectedCategory);

  const renderTipsView = () => (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      {/* Today's Challenge */}
      <LinearGradient
        colors={isDarkMode ? ["#065f4620", "#0369a120"] : ["#d1fae5", "#dbeafe"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.challengeCard, { borderColor: colors.border }]}
      >
        <View style={[styles.challengeIcon, { backgroundColor: isDarkMode ? "#10b98130" : "#10b98120" }]}>
          <Feather name="target" size={24} color="#10b981" />
        </View>
        <View style={styles.challengeContent}>
          <Text style={[styles.challengeTitle, { color: colors.text }]}>Today's Challenge</Text>
          <Text style={[styles.challengeDesc, { color: colors.subtext }]}>
            Try unplugging 3 devices when not in use
          </Text>
        </View>
        <View style={styles.challengePoints}>
          <Text style={styles.pointsText}>+50</Text>
          <Text style={styles.pointsLabel}>points</Text>
        </View>
      </LinearGradient>

      {/* Savings Potential */}
      <View style={[styles.savingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.savingsLeft}>
          <View style={[styles.savingsIcon, { backgroundColor: isDarkMode ? "#10b98130" : "#d1fae5" }]}>
            <Feather name="trending-up" size={20} color="#10b981" />
          </View>
          <View>
            <Text style={[styles.savingsTitle, { color: colors.text }]}>Potential Monthly Savings</Text>
            <Text style={[styles.savingsSubtitle, { color: colors.subtext }]}>Based on your usage</Text>
          </View>
        </View>
        <View style={styles.savingsRight}>
          <Text style={styles.savingsAmount}>₱2,241.00</Text>
          <Text style={[styles.savingsPercent, { color: colors.subtext }]}>18% reduction</Text>
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContainer}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryBadge,
              selectedCategory === category
                ? styles.categoryBadgeActive
                : { backgroundColor: colors.muted, borderColor: colors.border },
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category
                  ? styles.categoryTextActive
                  : { color: colors.subtext },
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tips List */}
      <View style={styles.tipsList}>
        {filteredTips.length === 0 && selectedCategory === "Favorites" ? (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="heart-outline" size={48} color={colors.subtext} />
            <Text style={[styles.emptyStateTitle, { color: colors.text }]}>No Favorites Yet</Text>
            <Text style={[styles.emptyStateDesc, { color: colors.subtext }]}>
              Tap the heart icon on any tip to save it here
            </Text>
          </View>
        ) : (
          filteredTips.map((tip, index) => (
            <Animated.View
              key={tip.id}
              style={[
                styles.tipCard,
                { 
                  backgroundColor: colors.card, 
                  borderColor: colors.border,
                  opacity: fadeAnim,
                  transform: [{ 
                    translateY: Animated.multiply(slideAnim, new Animated.Value(1 + index * 0.1)) 
                  }],
                },
              ]}
            >
              <View style={[styles.tipIcon, { backgroundColor: isDarkMode ? tip.darkBgColor : tip.bgColor }]}>
                <Feather name={tip.icon as any} size={24} color={tip.color} />
              </View>
              <View style={styles.tipContent}>
                <View style={styles.tipHeader}>
                  <Text style={[styles.tipTitle, { color: colors.text }]} numberOfLines={2}>
                    {tip.title}
                  </Text>
                  <TouchableOpacity 
                    style={styles.favoriteBtn}
                    onPress={() => toggleFavorite(tip.id)}
                  >
                    <Ionicons 
                      name={favorites.includes(tip.id) ? "heart" : "heart-outline"} 
                      size={20} 
                      color="#ef4444" 
                    />
                  </TouchableOpacity>
                </View>
                <Text style={[styles.tipDesc, { color: colors.subtext }]} numberOfLines={3}>
                  {tip.description}
                </Text>
                <View style={styles.tipFooter}>
                  <View style={[styles.categoryTag, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                    <Text style={[styles.categoryTagText, { color: colors.subtext }]}>{tip.category}</Text>
                  </View>
                  <View style={[styles.savingsBadge, { backgroundColor: isDarkMode ? "#10b98130" : "#d1fae5" }]}>
                    <Text style={styles.savingsBadgeText}>{tip.savings}</Text>
                  </View>
                </View>
              </View>
            </Animated.View>
          ))
        )}
      </View>
    </Animated.View>
  );

  const renderProjectionsView = () => (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      {/* Summary Card */}
      <View style={[styles.projectionSummary, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.projectionTitle, { color: colors.text }]}>Savings Projection</Text>
        <Text style={[styles.projectionSubtitle, { color: colors.subtext }]}>
          Estimated savings if you follow all tips
        </Text>
        
        <View style={styles.projectionStats}>
          <View style={styles.projectionStat}>
            <Text style={styles.projectionValue}>₱26,892</Text>
            <Text style={[styles.projectionLabel, { color: colors.subtext }]}>Annual Savings</Text>
          </View>
          <View style={[styles.projectionDivider, { backgroundColor: colors.border }]} />
          <View style={styles.projectionStat}>
            <Text style={[styles.projectionValue, { color: "#10b981" }]}>22%</Text>
            <Text style={[styles.projectionLabel, { color: colors.subtext }]}>Reduction</Text>
          </View>
        </View>
      </View>

      {/* Monthly Breakdown */}
      <View style={[styles.breakdownCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.breakdownTitle, { color: colors.text }]}>Monthly Breakdown</Text>
        
        {projectionData.map((item, index) => (
          <View key={item.month} style={styles.breakdownRow}>
            <Text style={[styles.breakdownMonth, { color: colors.text }]}>{item.month}</Text>
            <View style={styles.breakdownBars}>
              <View style={styles.barContainer}>
                <View style={[styles.barCurrent, { width: `${(item.current / 5000) * 100}%` }]} />
              </View>
              <View style={styles.barContainer}>
                <View style={[styles.barProjected, { width: `${(item.projected / 5000) * 100}%` }]} />
              </View>
            </View>
            <View style={styles.breakdownValues}>
              <Text style={[styles.breakdownValue, { color: colors.subtext }]}>₱{item.current.toLocaleString()}</Text>
              <Text style={styles.breakdownSaved}>₱{item.projected.toLocaleString()}</Text>
            </View>
          </View>
        ))}

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#ef4444" }]} />
            <Text style={[styles.legendText, { color: colors.subtext }]}>Current</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#10b981" }]} />
            <Text style={[styles.legendText, { color: colors.subtext }]}>Projected</Text>
          </View>
        </View>
      </View>

      {/* Tips Impact */}
      <View style={[styles.impactCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.impactTitle, { color: colors.text }]}>Tips Impact</Text>
        
        {[
          { tip: "LED Bulbs", impact: 80, color: "#eab308" },
          { tip: "Cold Water Wash", impact: 90, color: "#06b6d4" },
          { tip: "Thermostat Optimization", impact: 23, color: "#ef4444" },
          { tip: "Unplug Devices", impact: 10, color: "#3b82f6" },
        ].map((item) => (
          <View key={item.tip} style={styles.impactRow}>
            <Text style={[styles.impactTip, { color: colors.text }]}>{item.tip}</Text>
            <View style={styles.impactBarContainer}>
              <View style={[styles.impactBar, { width: `${item.impact}%`, backgroundColor: item.color }]} />
            </View>
            <Text style={[styles.impactPercent, { color: item.color }]}>{item.impact}%</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );

  const renderCommunityView = () => (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      {/* Current Challenge */}
      <LinearGradient
        colors={isDarkMode ? ["#7c3aed20", "#6366f120"] : ["#ede9fe", "#e0e7ff"]}
        style={[styles.communityChallenge, { borderColor: colors.border }]}
      >
        <Text style={styles.challengeEmoji}>🏆</Text>
        <Text style={[styles.communityChallengeTitle, { color: colors.text }]}>Current Challenge</Text>
        <Text style={[styles.communityChallengeDesc, { color: colors.subtext }]}>
          Reduce peak hour usage by 20% this month
        </Text>
        
        <View style={styles.progressContainer}>
          <View style={[styles.progressBg, { backgroundColor: isDarkMode ? "#ffffff20" : "#ffffff80" }]}>
            <View style={[styles.progressFill, { width: "78%" }]} />
          </View>
          <Text style={styles.progressText}>78%</Text>
        </View>
        
        <Text style={[styles.challengeMeta, { color: colors.subtext }]}>
          1,247 participants • Ends in 12 days
        </Text>
      </LinearGradient>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: isDarkMode ? "#3b82f620" : "#dbeafe" }]}>
          <Text style={[styles.statValue, { color: "#3b82f6" }]}>#23</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Your Rank</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: isDarkMode ? "#10b98120" : "#d1fae5" }]}>
          <Text style={[styles.statValue, { color: "#10b981" }]}>+125</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Points Earned</Text>
        </View>
      </View>

      {/* Leaderboard */}
      <View style={[styles.leaderboardCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.leaderboardHeader}>
          <Feather name="award" size={20} color="#eab308" />
          <Text style={[styles.leaderboardTitle, { color: colors.text }]}>Leaderboard</Text>
        </View>
        
        {leaderboard.map((user, index) => (
          <View
            key={user.name}
            style={[
              styles.leaderboardRow,
              user.name === "You" && styles.leaderboardRowHighlight,
              user.name === "You" && { backgroundColor: isDarkMode ? "#10b98120" : "#d1fae510", borderColor: "#10b98140" },
              { borderBottomColor: colors.border },
            ]}
          >
            <View style={styles.leaderboardLeft}>
              <Text style={[
                styles.leaderboardRank,
                user.rank <= 3 && styles.leaderboardRankTop,
              ]}>
                #{user.rank}
              </Text>
              <Text style={[styles.leaderboardName, { color: colors.text }]}>{user.name}</Text>
            </View>
            <Text style={styles.leaderboardPoints}>{user.points} pts</Text>
          </View>
        ))}
      </View>

      {/* Achievements Preview */}
      <View style={[styles.achievementsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.achievementsTitle, { color: colors.text }]}>Recent Achievements</Text>
        
        <View style={styles.achievementsList}>
          {[
            { icon: "zap", title: "First Saver", color: "#3b82f6" },
            { icon: "target", title: "Goal Setter", color: "#10b981" },
            { icon: "award", title: "Week Streak", color: "#eab308" },
          ].map((achievement) => (
            <View key={achievement.title} style={styles.achievementItem}>
              <View style={[styles.achievementIcon, { backgroundColor: `${achievement.color}20` }]}>
                <Feather name={achievement.icon as any} size={20} color={achievement.color} />
              </View>
              <Text style={[styles.achievementText, { color: colors.subtext }]}>{achievement.title}</Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Energy Tips</Text>
            <Text style={[styles.headerSubtitle, { color: colors.subtext }]}>
              Save money and help the environment
            </Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={[styles.headerIconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => setSelectedCategory(selectedCategory === "Favorites" ? "All" : "Favorites")}
            >
              <Ionicons 
                name={selectedCategory === "Favorites" ? "heart" : "heart-outline"} 
                size={20} 
                color="#ef4444" 
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* View Toggle */}
        <View style={[styles.toggleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.toggleBtn, activeView === "tips" && styles.toggleBtnActive]}
            onPress={() => setActiveView("tips")}
          >
            <Feather name="sun" size={16} color={activeView === "tips" ? "#fff" : colors.subtext} />
            <Text style={[styles.toggleText, activeView === "tips" && styles.toggleTextActive]}>
              Tips
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.toggleBtn, activeView === "projections" && styles.toggleBtnActive]}
            onPress={() => setActiveView("projections")}
          >
            <Feather name="bar-chart-2" size={16} color={activeView === "projections" ? "#fff" : colors.subtext} />
            <Text style={[styles.toggleText, activeView === "projections" && styles.toggleTextActive]}>
              Projections
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.toggleBtn, activeView === "community" && styles.toggleBtnActive]}
            onPress={() => setActiveView("community")}
          >
            <Feather name="users" size={16} color={activeView === "community" ? "#fff" : colors.subtext} />
            <Text style={[styles.toggleText, activeView === "community" && styles.toggleTextActive]}>
              Community
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {activeView === "tips" && renderTipsView()}
        {activeView === "projections" && renderProjectionsView()}
        {activeView === "community" && renderCommunityView()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 50,
    paddingBottom: 100,
  },
  
  // Header
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  headerRight: {
    flexDirection: "row",
    gap: 10,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  // Toggle
  toggleCard: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  toggleBtnActive: {
    backgroundColor: "#10b981",
  },
  toggleText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#64748b",
  },
  toggleTextActive: {
    color: "#fff",
  },

  // Challenge Card
  challengeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  challengeIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  challengeContent: {
    flex: 1,
    marginLeft: 12,
  },
  challengeTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  challengeDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  challengePoints: {
    alignItems: "flex-end",
  },
  pointsText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#10b981",
  },
  pointsLabel: {
    fontSize: 11,
    color: "#10b981",
  },

  // Savings Card
  savingsCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  savingsLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  savingsIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  savingsTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  savingsSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  savingsRight: {
    alignItems: "flex-end",
  },
  savingsAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#10b981",
  },
  savingsPercent: {
    fontSize: 12,
    marginTop: 2,
  },

  // Category Filter
  categoryScroll: {
    marginBottom: 16,
  },
  categoryContainer: {
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryBadgeActive: {
    backgroundColor: "#10b981",
    borderColor: "#10b981",
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "500",
  },
  categoryTextActive: {
    color: "#fff",
  },

  // Tips List
  tipsList: {
    gap: 12,
  },
  tipCard: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  tipIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  tipContent: {
    flex: 1,
    marginLeft: 12,
  },
  tipHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  favoriteBtn: {
    padding: 4,
  },
  tipFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  savingsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  savingsBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#10b981",
  },
  tipDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  emptyState: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  emptyStateDesc: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
  },
  categoryTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  categoryTagText: {
    fontSize: 11,
  },

  // Projections
  projectionSummary: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  projectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  projectionSubtitle: {
    fontSize: 13,
    marginBottom: 20,
  },
  projectionStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  projectionStat: {
    flex: 1,
    alignItems: "center",
  },
  projectionValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#10b981",
  },
  projectionLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  projectionDivider: {
    width: 1,
    height: 40,
    marginHorizontal: 20,
  },

  // Breakdown
  breakdownCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
  },
  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  breakdownMonth: {
    width: 36,
    fontSize: 13,
    fontWeight: "500",
  },
  breakdownBars: {
    flex: 1,
    marginHorizontal: 12,
    gap: 4,
  },
  barContainer: {
    height: 6,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    overflow: "hidden",
  },
  barCurrent: {
    height: "100%",
    backgroundColor: "#ef4444",
    borderRadius: 3,
  },
  barProjected: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 3,
  },
  breakdownValues: {
    width: 70,
    alignItems: "flex-end",
  },
  breakdownValue: {
    fontSize: 11,
  },
  breakdownSaved: {
    fontSize: 11,
    color: "#10b981",
    fontWeight: "600",
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
  },

  // Impact
  impactCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  impactTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
  },
  impactRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  impactTip: {
    width: 100,
    fontSize: 13,
  },
  impactBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 4,
    marginHorizontal: 12,
    overflow: "hidden",
  },
  impactBar: {
    height: "100%",
    borderRadius: 4,
  },
  impactPercent: {
    width: 40,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
  },

  // Community
  communityChallenge: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: 16,
  },
  challengeEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  communityChallengeTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  communityChallengeDesc: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 16,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    gap: 12,
  },
  progressBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#8b5cf6",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8b5cf6",
  },
  challengeMeta: {
    fontSize: 12,
    marginTop: 12,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },

  // Leaderboard
  leaderboardCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  leaderboardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  leaderboardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  leaderboardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  leaderboardRowHighlight: {
    marginHorizontal: -12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderBottomWidth: 1,
  },
  leaderboardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  leaderboardRank: {
    fontSize: 13,
    fontWeight: "500",
    color: "#64748b",
    width: 30,
  },
  leaderboardRankTop: {
    color: "#eab308",
  },
  leaderboardName: {
    fontSize: 14,
    fontWeight: "500",
  },
  leaderboardPoints: {
    fontSize: 14,
    fontWeight: "600",
    color: "#10b981",
  },

  // Achievements
  achievementsCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  achievementsTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
  },
  achievementsList: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  achievementItem: {
    alignItems: "center",
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  achievementText: {
    fontSize: 12,
  },
});
