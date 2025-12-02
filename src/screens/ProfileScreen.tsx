import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  TextInput,
  Alert,
  Animated,
  Platform,
  Pressable,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../navigation/AuthContext";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Props = {
  isDarkMode: boolean;
  setIsDarkMode: (v: boolean) => void;
};

// Achievements & sample data
const achievements = [
  { id: 1, title: "Energy Saver", description: "Saved 20% energy this month", earned: true, progress: 100, points: 500, icon: "flash" },
  { id: 2, title: "Goal Achiever", description: "Met your savings goal 5 times", earned: true, progress: 100, points: 300, icon: "trophy" },
  { id: 3, title: "Eco Champion", description: "Reduce carbon footprint by 30%", earned: false, progress: 73, points: 1000, icon: "leaf" },
  { id: 4, title: "Smart Scheduler", description: "Use automated scheduling for 10 devices", earned: false, progress: 60, points: 250, icon: "clock" },
  { id: 5, title: "Community Leader", description: "Top 10% in community challenges", earned: false, progress: 45, points: 750, icon: "users" },
];

const communityStats = {
  rank: 23,
  totalUsers: 1247,
  monthlyChallenge: "Reduce peak hour usage",
  challengeProgress: 78,
  friendsConnected: 8,
};

// Quick actions for the profile
const quickActions = [
  { id: 1, title: "Energy Goals", icon: "target", color: "#3b82f6", bgColor: "#dbeafe" },
  { id: 2, title: "Usage History", icon: "bar-chart-2", color: "#10b981", bgColor: "#d1fae5" },
  { id: 3, title: "Smart Schedule", icon: "calendar", color: "#8b5cf6", bgColor: "#ede9fe" },
  { id: 4, title: "Reports", icon: "file-text", color: "#f59e0b", bgColor: "#fef3c7" },
];

// Subscription tiers
const subscriptionFeatures = [
  { title: "Unlimited Devices", included: true },
  { title: "Advanced Analytics", included: true },
  { title: "Priority Support", included: true },
  { title: "Custom Alerts", included: true },
  { title: "API Access", included: false },
];

export default function ProfileScreen({ isDarkMode, setIsDarkMode }: Props) {
  const navigation = useNavigation<any>();
  const { signOut, user } = useAuth();
  const [name, setName] = useState(user?.name || "User");
  const [email, setEmail] = useState(user?.email || "user@example.com");
  const [editing, setEditing] = useState(false);
  const [tmpName, setTmpName] = useState("");
  const [tmpEmail, setTmpEmail] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [autoSchedule, setAutoSchedule] = useState(false);
  const [selectedTab, setSelectedTab] = useState<"achievements" | "community">("achievements");
  const [showSubscription, setShowSubscription] = useState(false);
  
  // Modal states for quick actions
  const [showEnergyGoals, setShowEnergyGoals] = useState(false);
  const [showUsageHistory, setShowUsageHistory] = useState(false);
  const [showSmartSchedule, setShowSmartSchedule] = useState(false);
  const [showReports, setShowReports] = useState(false);
  const [showEnergyImpact, setShowEnergyImpact] = useState(false);
  
  // Energy Goals data
  const [dailyGoal, setDailyGoal] = useState(35);
  const [weeklyGoal, setWeeklyGoal] = useState(200);
  const [monthlyGoal, setMonthlyGoal] = useState(800);
  const currentUsage = { daily: 28.5, weekly: 145, monthly: 520 };
  
  // Usage History data
  const usageHistoryData = {
    daily: [
      { day: "Mon", usage: 32, peak: "6-9 PM" },
      { day: "Tue", usage: 28, peak: "7-10 PM" },
      { day: "Wed", usage: 35, peak: "5-8 PM" },
      { day: "Thu", usage: 30, peak: "6-9 PM" },
      { day: "Fri", usage: 42, peak: "4-9 PM" },
      { day: "Sat", usage: 38, peak: "All Day" },
      { day: "Sun", usage: 25, peak: "Evening" },
    ],
    highestDevice: "Air Conditioner",
    avgDaily: 32.9,
  };
  
  // Smart Schedules data
  const [schedules, setSchedules] = useState([
    { id: "1", device: "Living Room AC", time: "6:00 PM", action: "Turn On", repeat: "Weekdays", enabled: true },
    { id: "2", device: "Bedroom Light", time: "10:00 PM", action: "Turn Off", repeat: "Daily", enabled: true },
    { id: "3", device: "Water Heater", time: "6:30 AM", action: "Turn On", repeat: "Daily", enabled: false },
    { id: "4", device: "Smart TV", time: "11:00 PM", action: "Turn Off", repeat: "Daily", enabled: true },
  ]);
  
  // Reports data
  const reportsData = {
    weekly: {
      totalConsumption: "185.2 kWh",
      cost: "₱1,111",
      highestDevice: "Air Conditioner (45%)",
      savings: "8% vs last week",
    },
    monthly: {
      totalConsumption: "720.5 kWh",
      cost: "₱4,323",
      highestDevice: "Air Conditioner (42%)",
      savings: "15% vs last month",
    },
  };

  // animated value for points counter
  const points = 1550;
  const pointsAnim = useRef(new Animated.Value(0)).current;
  const [displayPoints, setDisplayPoints] = useState(0);

  useEffect(() => {
    // animate and update displayPoints via listener (avoids accessing internal methods)
    const id = pointsAnim.addListener(({ value }) => setDisplayPoints(Math.round(value)));
    Animated.timing(pointsAnim, {
      toValue: points,
      duration: 700,
      useNativeDriver: false,
    }).start();
    return () => pointsAnim.removeListener(id);
  }, [pointsAnim]);

  // Update name/email when user changes (e.g., after login)
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  // load saved profile from storage (in case it was edited)
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem("profile");
        if (raw) {
          const p = JSON.parse(raw);
          if (p.name) setName(p.name);
          if (p.email) setEmail(p.email);
        }
      } catch {
        /* ignore */
      }
    })();
  }, []);

  useEffect(() => {
    setTmpName(name);
    setTmpEmail(email);
  }, [editing, name, email]);

  const saveProfile = async () => {
    if (!tmpName.trim() || !tmpEmail.trim()) {
      Alert.alert("Validation", "Name and email cannot be empty.");
      return;
    }
    try {
      const payload = { name: tmpName.trim(), email: tmpEmail.trim() };
      await AsyncStorage.setItem("profile", JSON.stringify(payload));
      setName(payload.name);
      setEmail(payload.email);
      setEditing(false);
      Alert.alert("Saved", "Profile updated.");
    } catch {
      Alert.alert("Error", "Unable to save profile.");
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: () => {
            // signOut now handles clearing auth data and navigation
            signOut();
          },
        },
      ]
    );
  };

  // helper to render simple progress bar
  const ProgressBar = ({ percent }: { percent: number }) => (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${percent}%` }]} />
    </View>
  );

  const themeStyles = {
    bg: isDarkMode ? "#0f172a" : "#f8fafc",
    card: isDarkMode ? "#1e293b" : "#fff",
    text: isDarkMode ? "#f1f5f9" : "#0f172a",
    subtext: isDarkMode ? "#94a3b8" : "#64748b",
    muted: isDarkMode ? "#334155" : "#f1f5f9",
    border: isDarkMode ? "#334155" : "#e2e8f0",
    accent: "#10b981",
    accentLight: isDarkMode ? "#065f46" : "#d1fae5",
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeStyles.bg }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header with Gradient */}
        <LinearGradient
          colors={isDarkMode ? ["#065f46", "#0f172a"] : ["#10b981", "#06b6d4"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.profileHeader}
        >
          <View style={styles.profileHeaderContent}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {name
                    .split(" ")
                    .map((s) => s[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </Text>
              </View>
              <TouchableOpacity style={styles.editAvatarBtn} onPress={() => setEditing(true)}>
                <Feather name="edit-2" size={12} color="#fff" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.profileName}>{name}</Text>
            <Text style={styles.profileEmail}>{email}</Text>
            
            <View style={styles.membershipBadge}>
              <MaterialCommunityIcons name="crown" size={14} color="#fbbf24" />
              <Text style={styles.membershipText}>Premium Member</Text>
            </View>
          </View>
          
          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{displayPoints}</Text>
              <Text style={styles.statLabel}>Points</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>#{communityStats.rank}</Text>
              <Text style={styles.statLabel}>Rank</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{achievements.filter(a => a.earned).length}</Text>
              <Text style={styles.statLabel}>Badges</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={[styles.sectionTitle, { color: themeStyles.text }]}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={[styles.quickActionCard, { backgroundColor: themeStyles.card, borderColor: themeStyles.border }]}
                onPress={() => {
                  if (action.id === 1) setShowEnergyGoals(true);
                  else if (action.id === 2) setShowUsageHistory(true);
                  else if (action.id === 3) setShowSmartSchedule(true);
                  else if (action.id === 4) setShowReports(true);
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: isDarkMode ? action.color + "30" : action.bgColor }]}>
                  <Feather name={action.icon as any} size={20} color={action.color} />
                </View>
                <Text style={[styles.quickActionText, { color: themeStyles.text }]}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Energy Impact Card */}
        <View style={[styles.card, { backgroundColor: themeStyles.card, borderColor: themeStyles.border }]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <View style={[styles.cardIconBg, { backgroundColor: isDarkMode ? "#1e40af30" : "#dbeafe" }]}>
                <Feather name="trending-up" size={16} color="#3b82f6" />
              </View>
              <Text style={[styles.cardTitle, { color: themeStyles.text }]}>Your Energy Impact</Text>
            </View>
            <TouchableOpacity onPress={() => setShowEnergyImpact(true)}>
              <Text style={styles.viewAllText}>View Details</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.impactGrid}>
            <View style={[styles.impactCard, { backgroundColor: isDarkMode ? "#065f4630" : "#d1fae5" }]}>
              <MaterialCommunityIcons name="flash" size={24} color="#10b981" />
              <Text style={[styles.impactValue, { color: themeStyles.text }]}>247 kWh</Text>
              <Text style={[styles.impactLabel, { color: themeStyles.subtext }]}>Energy Saved</Text>
            </View>
            <View style={[styles.impactCard, { backgroundColor: isDarkMode ? "#7c3aed30" : "#ede9fe" }]}>
              <MaterialCommunityIcons name="currency-php" size={24} color="#8b5cf6" />
              <Text style={[styles.impactValue, { color: themeStyles.text }]}>₱1,482</Text>
              <Text style={[styles.impactLabel, { color: themeStyles.subtext }]}>Money Saved</Text>
            </View>
            <View style={[styles.impactCard, { backgroundColor: isDarkMode ? "#0369a130" : "#e0f2fe" }]}>
              <MaterialCommunityIcons name="leaf" size={24} color="#0ea5e9" />
              <Text style={[styles.impactValue, { color: themeStyles.text }]}>186 kg</Text>
              <Text style={[styles.impactLabel, { color: themeStyles.subtext }]}>CO₂ Reduced</Text>
            </View>
          </View>
        </View>

        {/* Achievements Section */}
        <View style={[styles.card, { backgroundColor: themeStyles.card, borderColor: themeStyles.border }]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <View style={[styles.cardIconBg, { backgroundColor: isDarkMode ? "#f59e0b30" : "#fef3c7" }]}>
                <Feather name="award" size={16} color="#f59e0b" />
              </View>
              <Text style={[styles.cardTitle, { color: themeStyles.text }]}>Achievements</Text>
            </View>
            <View style={styles.tabButtons}>
              <TouchableOpacity
                style={[styles.tabBtn, selectedTab === "achievements" && styles.tabBtnActive]}
                onPress={() => setSelectedTab("achievements")}
              >
                <Text style={[styles.tabText, selectedTab === "achievements" && styles.tabTextActive]}>Badges</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabBtn, selectedTab === "community" && styles.tabBtnActive]}
                onPress={() => setSelectedTab("community")}
              >
                <Text style={[styles.tabText, selectedTab === "community" && styles.tabTextActive]}>Community</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.cardContent}>
            {selectedTab === "achievements" ? (
              <View>
                {achievements.map((a) => (
                  <View key={a.id} style={[styles.achievementRow, { borderBottomColor: themeStyles.border }]}>
                    <View style={[styles.achievementIcon, { backgroundColor: a.earned ? (isDarkMode ? "#16a34a30" : "#dcfce7") : themeStyles.muted }]}>
                      <Feather name={a.icon as any} size={18} color={a.earned ? "#16a34a" : themeStyles.subtext} />
                    </View>

                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <View style={styles.achievementTitleRow}>
                        <Text style={[styles.achievementTitle, { color: themeStyles.text }]}>{a.title}</Text>
                        {a.earned && (
                          <View style={styles.earnedBadge}>
                            <Feather name="check" size={10} color="#fff" />
                          </View>
                        )}
                      </View>
                      <Text style={[styles.smallMuted, { color: themeStyles.subtext }]}>{a.description}</Text>
                      {!a.earned && (
                        <View style={styles.achievementProgressRow}>
                          <View style={[styles.progressTrack, { backgroundColor: themeStyles.muted }]}>
                            <LinearGradient
                              colors={["#8b5cf6", "#6366f1"]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                              style={[styles.progressFillGradient, { width: `${a.progress}%` }]}
                            />
                          </View>
                          <Text style={[styles.progressPercent, { color: themeStyles.subtext }]}>{a.progress}%</Text>
                        </View>
                      )}
                    </View>

                    <View style={[styles.pointsBadge, { backgroundColor: a.earned ? "#10b981" : themeStyles.muted }]}>
                      <Text style={{ color: a.earned ? "#fff" : themeStyles.subtext, fontSize: 11, fontWeight: "600" }}>
                        {a.earned ? "✓" : `${a.points}`}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View>
                <View style={styles.communityGrid}>
                  <View style={[styles.communityCard, { backgroundColor: isDarkMode ? "#1e40af30" : "#eff6ff" }]}>
                    <MaterialCommunityIcons name="trophy" size={24} color="#2563eb" />
                    <Text style={[styles.communityNumber, { color: "#2563eb" }]}>#{communityStats.rank}</Text>
                    <Text style={[styles.smallMuted, { color: themeStyles.subtext }]}>Global Rank</Text>
                  </View>

                  <View style={[styles.communityCard, { backgroundColor: isDarkMode ? "#16a34a30" : "#dcfce7" }]}>
                    <MaterialCommunityIcons name="account-group" size={24} color="#16a34a" />
                    <Text style={[styles.communityNumber, { color: "#16a34a" }]}>{communityStats.friendsConnected}</Text>
                    <Text style={[styles.smallMuted, { color: themeStyles.subtext }]}>Friends</Text>
                  </View>
                </View>

                <View style={[styles.challengeBox, { backgroundColor: isDarkMode ? "#7c3aed20" : "#f5f3ff" }]}>
                  <View style={styles.challengeHeader}>
                    <MaterialCommunityIcons name="flag-checkered" size={20} color="#7c3aed" />
                    <Text style={[styles.challengeTitle, { color: themeStyles.text }]}>Monthly Challenge</Text>
                  </View>
                  <Text style={[styles.challengeDesc, { color: themeStyles.subtext }]}>{communityStats.monthlyChallenge}</Text>
                  <View style={styles.challengeProgressRow}>
                    <View style={[styles.progressTrack, { backgroundColor: isDarkMode ? "#374151" : "#e9d5ff", flex: 1 }]}>
                      <LinearGradient
                        colors={["#8b5cf6", "#a855f7"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[styles.progressFillGradient, { width: `${communityStats.challengeProgress}%` }]}
                      />
                    </View>
                    <Text style={[styles.progressPercent, { color: "#7c3aed", fontWeight: "700" }]}>{communityStats.challengeProgress}%</Text>
                  </View>
                </View>

                <TouchableOpacity style={styles.inviteBtn} onPress={() => Alert.alert("Invite", "Invite friends feature coming soon.")}>
                  <LinearGradient
                    colors={["#3b82f6", "#2563eb"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.inviteBtnGradient}
                  >
                    <Feather name="user-plus" size={16} color="#fff" />
                    <Text style={styles.inviteBtnText}>Invite Friends</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Subscription Card */}
        <TouchableOpacity 
          style={[styles.subscriptionCard, { borderColor: themeStyles.border }]}
          onPress={() => setShowSubscription(true)}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#fbbf24", "#f59e0b"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.subscriptionGradient}
          >
            <View style={styles.subscriptionContent}>
              <View>
                <View style={styles.subscriptionBadge}>
                  <MaterialCommunityIcons name="crown" size={12} color="#fff" />
                  <Text style={styles.subscriptionBadgeText}>PREMIUM</Text>
                </View>
                <Text style={styles.subscriptionTitle}>You're on Premium!</Text>
                <Text style={styles.subscriptionDesc}>Enjoy all premium features</Text>
              </View>
              <Feather name="chevron-right" size={24} color="#fff" />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Settings List */}
        <View style={[styles.card, { backgroundColor: themeStyles.card, borderColor: themeStyles.border }]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <View style={[styles.cardIconBg, { backgroundColor: isDarkMode ? "#6b728030" : "#f1f5f9" }]}>
                <Feather name="settings" size={16} color="#6b7280" />
              </View>
              <Text style={[styles.cardTitle, { color: themeStyles.text }]}>Settings</Text>
            </View>
          </View>

          <View style={styles.settingsContainer}>
            <View style={[styles.settingRow, { borderBottomColor: themeStyles.border }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBox, { backgroundColor: isDarkMode ? "#3b82f630" : "#dbeafe" }]}>
                  <Feather name="bell" size={18} color="#3b82f6" />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[styles.settingTitle, { color: themeStyles.text }]}>Push Notifications</Text>
                  <Text style={[styles.settingDesc, { color: themeStyles.subtext }]}>Get alerts about energy usage</Text>
                </View>
              </View>
              <Switch 
                value={notificationsEnabled} 
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: "#d1d5db", true: "#86efac" }}
                thumbColor={notificationsEnabled ? "#10b981" : "#f4f3f4"}
              />
            </View>

            <View style={[styles.settingRow, { borderBottomColor: themeStyles.border }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBox, { backgroundColor: isDarkMode ? "#8b5cf630" : "#ede9fe" }]}>
                  <Feather name="moon" size={18} color="#8b5cf6" />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[styles.settingTitle, { color: themeStyles.text }]}>Dark Mode</Text>
                  <Text style={[styles.settingDesc, { color: themeStyles.subtext }]}>Switch between themes</Text>
                </View>
              </View>
              <Switch 
                value={isDarkMode} 
                onValueChange={setIsDarkMode}
                trackColor={{ false: "#d1d5db", true: "#86efac" }}
                thumbColor={isDarkMode ? "#10b981" : "#f4f3f4"}
              />
            </View>

            <View style={[styles.settingRow, { borderBottomColor: themeStyles.border }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBox, { backgroundColor: isDarkMode ? "#f59e0b30" : "#fef3c7" }]}>
                  <Feather name="mail" size={18} color="#f59e0b" />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[styles.settingTitle, { color: themeStyles.text }]}>Email Alerts</Text>
                  <Text style={[styles.settingDesc, { color: themeStyles.subtext }]}>Weekly energy reports</Text>
                </View>
              </View>
              <Switch 
                value={emailAlerts} 
                onValueChange={setEmailAlerts}
                trackColor={{ false: "#d1d5db", true: "#86efac" }}
                thumbColor={emailAlerts ? "#10b981" : "#f4f3f4"}
              />
            </View>

            <View style={[styles.settingRow, { borderBottomColor: themeStyles.border }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBox, { backgroundColor: isDarkMode ? "#10b98130" : "#d1fae5" }]}>
                  <Feather name="zap" size={18} color="#10b981" />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[styles.settingTitle, { color: themeStyles.text }]}>Auto Schedule</Text>
                  <Text style={[styles.settingDesc, { color: themeStyles.subtext }]}>Smart device automation</Text>
                </View>
              </View>
              <Switch 
                value={autoSchedule} 
                onValueChange={setAutoSchedule}
                trackColor={{ false: "#d1d5db", true: "#86efac" }}
                thumbColor={autoSchedule ? "#10b981" : "#f4f3f4"}
              />
            </View>

            <TouchableOpacity style={[styles.settingRow, { borderBottomColor: themeStyles.border }]} onPress={() => Alert.alert("Privacy & Security", "Privacy settings coming soon!")}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBox, { backgroundColor: isDarkMode ? "#ef444430" : "#fee2e2" }]}>
                  <Feather name="shield" size={18} color="#ef4444" />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[styles.settingTitle, { color: themeStyles.text }]}>Privacy & Security</Text>
                  <Text style={[styles.settingDesc, { color: themeStyles.subtext }]}>Manage your privacy</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={18} color={themeStyles.subtext} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.settingRow, { borderBottomColor: themeStyles.border }]} onPress={() => Alert.alert("Help & Support", "Help center coming soon!")}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBox, { backgroundColor: isDarkMode ? "#06b6d430" : "#cffafe" }]}>
                  <Feather name="help-circle" size={18} color="#06b6d4" />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[styles.settingTitle, { color: themeStyles.text }]}>Help & Support</Text>
                  <Text style={[styles.settingDesc, { color: themeStyles.subtext }]}>Get help and feedback</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={18} color={themeStyles.subtext} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingRow} onPress={() => navigation.navigate("Settings")}>
              <View style={styles.settingLeft}>
                <View style={[styles.iconBox, { backgroundColor: isDarkMode ? "#6366f130" : "#e0e7ff" }]}>
                  <Feather name="settings" size={18} color="#6366f1" />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[styles.settingTitle, { color: themeStyles.text }]}>View All Settings</Text>
                  <Text style={[styles.settingDesc, { color: themeStyles.subtext }]}>Advanced app settings</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={18} color={themeStyles.subtext} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity 
          style={[styles.signOutBtn, { backgroundColor: isDarkMode ? "#7f1d1d" : "#fee2e2", borderColor: isDarkMode ? "#991b1b" : "#fecaca" }]} 
          onPress={handleSignOut}
          activeOpacity={0.7}
        >
          <Feather name="log-out" size={18} color="#ef4444" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        {/* App Version */}
        <Text style={[styles.versionText, { color: themeStyles.subtext }]}>
          Smart Energy Saver v1.0.0
        </Text>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editing} animationType="slide" transparent onRequestClose={() => setEditing(false)}>
        <View style={[modalStyles.overlay, { backgroundColor: Platform.OS === "ios" ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.35)" }]}>
          <View style={[modalStyles.sheet, { backgroundColor: themeStyles.card }]}>
            <Text style={[modalStyles.title, { color: themeStyles.text }]}>Edit Profile</Text>
            <Text style={[modalStyles.label, { color: themeStyles.subtext }]}>Name</Text>
            <TextInput value={tmpName} onChangeText={setTmpName} style={[modalStyles.input, { borderColor: themeStyles.border, color: themeStyles.text }]} />
            <Text style={[modalStyles.label, { color: themeStyles.subtext }]}>Email</Text>
            <TextInput value={tmpEmail} onChangeText={setTmpEmail} keyboardType="email-address" style={[modalStyles.input, { borderColor: themeStyles.border, color: themeStyles.text }]} />
            <View style={modalStyles.row}>
              <TouchableOpacity style={[modalStyles.btn, { backgroundColor: "#e5e7eb" }]} onPress={() => setEditing(false)}>
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[modalStyles.btn, { backgroundColor: "#10b981" }]} onPress={saveProfile}>
                <Text style={{ color: "#fff" }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Energy Goals Modal */}
      <Modal visible={showEnergyGoals} animationType="slide" transparent onRequestClose={() => setShowEnergyGoals(false)}>
        <View style={[modalStyles.overlay, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
          <View style={[modalStyles.fullSheet, { backgroundColor: themeStyles.card }]}>
            <View style={modalStyles.modalHeader}>
              <Text style={[modalStyles.modalTitle, { color: themeStyles.text }]}>Energy Goals</Text>
              <TouchableOpacity onPress={() => setShowEnergyGoals(false)}>
                <Feather name="x" size={24} color={themeStyles.subtext} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Daily Goal */}
              <View style={[modalStyles.goalCard, { backgroundColor: isDarkMode ? "#1e40af20" : "#dbeafe" }]}>
                <View style={modalStyles.goalHeader}>
                  <View style={[modalStyles.goalIconBg, { backgroundColor: "#3b82f6" }]}>
                    <Feather name="sun" size={18} color="#fff" />
                  </View>
                  <Text style={[modalStyles.goalTitle, { color: themeStyles.text }]}>Daily Goal</Text>
                </View>
                <View style={modalStyles.goalProgress}>
                  <Text style={[modalStyles.goalCurrent, { color: themeStyles.text }]}>{currentUsage.daily} kWh</Text>
                  <Text style={[modalStyles.goalTarget, { color: themeStyles.subtext }]}>/ {dailyGoal} kWh</Text>
                </View>
                <View style={modalStyles.goalProgressBar}>
                  <View style={[modalStyles.goalProgressFill, { width: `${Math.min((currentUsage.daily / dailyGoal) * 100, 100)}%`, backgroundColor: "#3b82f6" }]} />
                </View>
                <Text style={[modalStyles.goalPercent, { color: currentUsage.daily > dailyGoal * 0.9 ? "#ef4444" : "#10b981" }]}>
                  {Math.round((currentUsage.daily / dailyGoal) * 100)}% used
                </Text>
              </View>

              {/* Weekly Goal */}
              <View style={[modalStyles.goalCard, { backgroundColor: isDarkMode ? "#7c3aed20" : "#ede9fe" }]}>
                <View style={modalStyles.goalHeader}>
                  <View style={[modalStyles.goalIconBg, { backgroundColor: "#8b5cf6" }]}>
                    <Feather name="calendar" size={18} color="#fff" />
                  </View>
                  <Text style={[modalStyles.goalTitle, { color: themeStyles.text }]}>Weekly Goal</Text>
                </View>
                <View style={modalStyles.goalProgress}>
                  <Text style={[modalStyles.goalCurrent, { color: themeStyles.text }]}>{currentUsage.weekly} kWh</Text>
                  <Text style={[modalStyles.goalTarget, { color: themeStyles.subtext }]}>/ {weeklyGoal} kWh</Text>
                </View>
                <View style={modalStyles.goalProgressBar}>
                  <View style={[modalStyles.goalProgressFill, { width: `${Math.min((currentUsage.weekly / weeklyGoal) * 100, 100)}%`, backgroundColor: "#8b5cf6" }]} />
                </View>
                <Text style={[modalStyles.goalPercent, { color: currentUsage.weekly > weeklyGoal * 0.9 ? "#ef4444" : "#10b981" }]}>
                  {Math.round((currentUsage.weekly / weeklyGoal) * 100)}% used
                </Text>
              </View>

              {/* Monthly Goal */}
              <View style={[modalStyles.goalCard, { backgroundColor: isDarkMode ? "#10b98120" : "#d1fae5" }]}>
                <View style={modalStyles.goalHeader}>
                  <View style={[modalStyles.goalIconBg, { backgroundColor: "#10b981" }]}>
                    <Feather name="trending-up" size={18} color="#fff" />
                  </View>
                  <Text style={[modalStyles.goalTitle, { color: themeStyles.text }]}>Monthly Goal</Text>
                </View>
                <View style={modalStyles.goalProgress}>
                  <Text style={[modalStyles.goalCurrent, { color: themeStyles.text }]}>{currentUsage.monthly} kWh</Text>
                  <Text style={[modalStyles.goalTarget, { color: themeStyles.subtext }]}>/ {monthlyGoal} kWh</Text>
                </View>
                <View style={modalStyles.goalProgressBar}>
                  <View style={[modalStyles.goalProgressFill, { width: `${Math.min((currentUsage.monthly / monthlyGoal) * 100, 100)}%`, backgroundColor: "#10b981" }]} />
                </View>
                <Text style={[modalStyles.goalPercent, { color: currentUsage.monthly > monthlyGoal * 0.9 ? "#ef4444" : "#10b981" }]}>
                  {Math.round((currentUsage.monthly / monthlyGoal) * 100)}% used
                </Text>
              </View>

              <TouchableOpacity style={modalStyles.editGoalBtn} onPress={() => Alert.alert("Edit Goals", "Goal editing coming soon!")}>
                <Feather name="edit-2" size={16} color="#fff" />
                <Text style={modalStyles.editGoalText}>Edit Goals</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Usage History Modal */}
      <Modal visible={showUsageHistory} animationType="slide" transparent onRequestClose={() => setShowUsageHistory(false)}>
        <View style={[modalStyles.overlay, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
          <View style={[modalStyles.fullSheet, { backgroundColor: themeStyles.card }]}>
            <View style={modalStyles.modalHeader}>
              <Text style={[modalStyles.modalTitle, { color: themeStyles.text }]}>Usage History</Text>
              <TouchableOpacity onPress={() => setShowUsageHistory(false)}>
                <Feather name="x" size={24} color={themeStyles.subtext} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Summary Stats */}
              <View style={modalStyles.historyStats}>
                <View style={[modalStyles.historyStat, { backgroundColor: isDarkMode ? "#10b98120" : "#d1fae5" }]}>
                  <Text style={[modalStyles.historyStatValue, { color: "#10b981" }]}>{usageHistoryData.avgDaily}</Text>
                  <Text style={[modalStyles.historyStatLabel, { color: themeStyles.subtext }]}>Avg Daily (kWh)</Text>
                </View>
                <View style={[modalStyles.historyStat, { backgroundColor: isDarkMode ? "#ef444420" : "#fee2e2" }]}>
                  <Text style={[modalStyles.historyStatValue, { color: "#ef4444" }]}>{usageHistoryData.highestDevice}</Text>
                  <Text style={[modalStyles.historyStatLabel, { color: themeStyles.subtext }]}>Highest Device</Text>
                </View>
              </View>

              {/* Daily Chart */}
              <Text style={[modalStyles.chartTitle, { color: themeStyles.text }]}>This Week</Text>
              <View style={modalStyles.chartContainer}>
                {usageHistoryData.daily.map((item, index) => (
                  <View key={index} style={modalStyles.chartBar}>
                    <View style={[modalStyles.chartBarFill, { height: `${(item.usage / 50) * 100}%`, backgroundColor: item.usage > 35 ? "#ef4444" : "#10b981" }]} />
                    <Text style={[modalStyles.chartBarLabel, { color: themeStyles.subtext }]}>{item.day}</Text>
                    <Text style={[modalStyles.chartBarValue, { color: themeStyles.text }]}>{item.usage}</Text>
                  </View>
                ))}
              </View>

              {/* Peak Hours */}
              <Text style={[modalStyles.chartTitle, { color: themeStyles.text, marginTop: 20 }]}>Peak Hours</Text>
              {usageHistoryData.daily.map((item, index) => (
                <View key={index} style={[modalStyles.peakRow, { borderBottomColor: themeStyles.border }]}>
                  <Text style={[modalStyles.peakDay, { color: themeStyles.text }]}>{item.day}</Text>
                  <View style={[modalStyles.peakBadge, { backgroundColor: isDarkMode ? "#f59e0b20" : "#fef3c7" }]}>
                    <Feather name="clock" size={12} color="#f59e0b" />
                    <Text style={[modalStyles.peakTime, { color: "#f59e0b" }]}>{item.peak}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Smart Schedule Modal */}
      <Modal visible={showSmartSchedule} animationType="slide" transparent onRequestClose={() => setShowSmartSchedule(false)}>
        <View style={[modalStyles.overlay, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
          <View style={[modalStyles.fullSheet, { backgroundColor: themeStyles.card }]}>
            <View style={modalStyles.modalHeader}>
              <Text style={[modalStyles.modalTitle, { color: themeStyles.text }]}>Smart Schedules</Text>
              <TouchableOpacity onPress={() => setShowSmartSchedule(false)}>
                <Feather name="x" size={24} color={themeStyles.subtext} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              {schedules.map((schedule) => (
                <View key={schedule.id} style={[modalStyles.scheduleCard, { backgroundColor: isDarkMode ? "#374151" : "#f9fafb", borderColor: themeStyles.border }]}>
                  <View style={modalStyles.scheduleTop}>
                    <View style={[modalStyles.scheduleIconBg, { backgroundColor: schedule.enabled ? "#10b981" : "#9ca3af" }]}>
                      <Feather name="clock" size={16} color="#fff" />
                    </View>
                    <View style={modalStyles.scheduleInfo}>
                      <Text style={[modalStyles.scheduleDevice, { color: themeStyles.text }]}>{schedule.device}</Text>
                      <Text style={[modalStyles.scheduleAction, { color: themeStyles.subtext }]}>{schedule.action} at {schedule.time}</Text>
                    </View>
                    <Switch
                      value={schedule.enabled}
                      onValueChange={(value) => {
                        setSchedules(prev => prev.map(s => s.id === schedule.id ? { ...s, enabled: value } : s));
                      }}
                      trackColor={{ false: "#d1d5db", true: "#86efac" }}
                      thumbColor={schedule.enabled ? "#10b981" : "#f4f3f4"}
                    />
                  </View>
                  <View style={modalStyles.scheduleBottom}>
                    <View style={[modalStyles.repeatBadge, { backgroundColor: isDarkMode ? "#6366f120" : "#e0e7ff" }]}>
                      <Feather name="repeat" size={12} color="#6366f1" />
                      <Text style={{ color: "#6366f1", fontSize: 12, marginLeft: 4 }}>{schedule.repeat}</Text>
                    </View>
                    <View style={modalStyles.scheduleActions}>
                      <TouchableOpacity style={modalStyles.scheduleActionBtn} onPress={() => Alert.alert("Edit", "Edit schedule coming soon!")}>
                        <Feather name="edit-2" size={14} color="#3b82f6" />
                      </TouchableOpacity>
                      <TouchableOpacity style={modalStyles.scheduleActionBtn} onPress={() => {
                        setSchedules(prev => prev.filter(s => s.id !== schedule.id));
                      }}>
                        <Feather name="trash-2" size={14} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}

              <TouchableOpacity style={modalStyles.addScheduleBtn} onPress={() => Alert.alert("Add Schedule", "Add new schedule coming soon!")}>
                <Feather name="plus" size={18} color="#fff" />
                <Text style={modalStyles.addScheduleText}>Add New Schedule</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Reports Modal */}
      <Modal visible={showReports} animationType="slide" transparent onRequestClose={() => setShowReports(false)}>
        <View style={[modalStyles.overlay, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
          <View style={[modalStyles.fullSheet, { backgroundColor: themeStyles.card }]}>
            <View style={modalStyles.modalHeader}>
              <Text style={[modalStyles.modalTitle, { color: themeStyles.text }]}>Energy Reports</Text>
              <TouchableOpacity onPress={() => setShowReports(false)}>
                <Feather name="x" size={24} color={themeStyles.subtext} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Weekly Report */}
              <View style={[modalStyles.reportCard, { borderColor: themeStyles.border }]}>
                <LinearGradient
                  colors={["#3b82f6", "#2563eb"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={modalStyles.reportHeader}
                >
                  <Feather name="calendar" size={20} color="#fff" />
                  <Text style={modalStyles.reportTitle}>Weekly Report</Text>
                </LinearGradient>
                <View style={modalStyles.reportContent}>
                  <View style={modalStyles.reportRow}>
                    <Text style={[modalStyles.reportLabel, { color: themeStyles.subtext }]}>Total Consumption</Text>
                    <Text style={[modalStyles.reportValue, { color: themeStyles.text }]}>{reportsData.weekly.totalConsumption}</Text>
                  </View>
                  <View style={modalStyles.reportRow}>
                    <Text style={[modalStyles.reportLabel, { color: themeStyles.subtext }]}>Total Cost</Text>
                    <Text style={[modalStyles.reportValue, { color: themeStyles.text }]}>{reportsData.weekly.cost}</Text>
                  </View>
                  <View style={modalStyles.reportRow}>
                    <Text style={[modalStyles.reportLabel, { color: themeStyles.subtext }]}>Highest Device</Text>
                    <Text style={[modalStyles.reportValue, { color: "#ef4444" }]}>{reportsData.weekly.highestDevice}</Text>
                  </View>
                  <View style={modalStyles.reportRow}>
                    <Text style={[modalStyles.reportLabel, { color: themeStyles.subtext }]}>Savings</Text>
                    <Text style={[modalStyles.reportValue, { color: "#10b981" }]}>{reportsData.weekly.savings}</Text>
                  </View>
                </View>
              </View>

              {/* Monthly Report */}
              <View style={[modalStyles.reportCard, { borderColor: themeStyles.border }]}>
                <LinearGradient
                  colors={["#8b5cf6", "#7c3aed"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={modalStyles.reportHeader}
                >
                  <Feather name="bar-chart-2" size={20} color="#fff" />
                  <Text style={modalStyles.reportTitle}>Monthly Report</Text>
                </LinearGradient>
                <View style={modalStyles.reportContent}>
                  <View style={modalStyles.reportRow}>
                    <Text style={[modalStyles.reportLabel, { color: themeStyles.subtext }]}>Total Consumption</Text>
                    <Text style={[modalStyles.reportValue, { color: themeStyles.text }]}>{reportsData.monthly.totalConsumption}</Text>
                  </View>
                  <View style={modalStyles.reportRow}>
                    <Text style={[modalStyles.reportLabel, { color: themeStyles.subtext }]}>Total Cost</Text>
                    <Text style={[modalStyles.reportValue, { color: themeStyles.text }]}>{reportsData.monthly.cost}</Text>
                  </View>
                  <View style={modalStyles.reportRow}>
                    <Text style={[modalStyles.reportLabel, { color: themeStyles.subtext }]}>Highest Device</Text>
                    <Text style={[modalStyles.reportValue, { color: "#ef4444" }]}>{reportsData.monthly.highestDevice}</Text>
                  </View>
                  <View style={modalStyles.reportRow}>
                    <Text style={[modalStyles.reportLabel, { color: themeStyles.subtext }]}>Savings</Text>
                    <Text style={[modalStyles.reportValue, { color: "#10b981" }]}>{reportsData.monthly.savings}</Text>
                  </View>
                </View>
              </View>

              {/* Suggestions */}
              <View style={[modalStyles.suggestionsCard, { backgroundColor: isDarkMode ? "#10b98120" : "#d1fae5" }]}>
                <View style={modalStyles.suggestionHeader}>
                  <Feather name="zap" size={18} color="#10b981" />
                  <Text style={[modalStyles.suggestionTitle, { color: "#10b981" }]}>Improvement Suggestions</Text>
                </View>
                <Text style={[modalStyles.suggestionText, { color: themeStyles.text }]}>
                  • Consider using AC in Eco Mode during peak hours{"\n"}
                  • Schedule water heater to run during off-peak hours{"\n"}
                  • Unplug devices when not in use to reduce standby power
                </Text>
              </View>

              <TouchableOpacity style={modalStyles.downloadBtn} onPress={() => Alert.alert("Download", "PDF export coming soon!")}>
                <Feather name="download" size={18} color="#fff" />
                <Text style={modalStyles.downloadText}>Download PDF Report</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Energy Impact Details Modal */}
      <Modal
        visible={showEnergyImpact}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEnergyImpact(false)}
      >
        <View style={modalStyles.overlay}>
          <View style={[modalStyles.fullSheet, { backgroundColor: themeStyles.card }]}>
            <View style={modalStyles.modalHeader}>
              <Text style={[modalStyles.modalTitle, { color: themeStyles.text }]}>Energy Impact Details</Text>
              <TouchableOpacity onPress={() => setShowEnergyImpact(false)}>
                <Feather name="x" size={24} color={themeStyles.subtext} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Summary Cards */}
              <View style={modalStyles.impactSummary}>
                <View style={[modalStyles.impactSummaryCard, { backgroundColor: isDarkMode ? "#065f4630" : "#d1fae5" }]}>
                  <View style={[modalStyles.impactIconCircle, { backgroundColor: "#10b98130" }]}>
                    <MaterialCommunityIcons name="lightning-bolt" size={28} color="#10b981" />
                  </View>
                  <Text style={[modalStyles.impactBigValue, { color: "#10b981" }]}>247 kWh</Text>
                  <Text style={[modalStyles.impactBigLabel, { color: themeStyles.subtext }]}>Total Energy Saved</Text>
                  <Text style={[modalStyles.impactSubtext, { color: themeStyles.subtext }]}>This Month</Text>
                </View>
              </View>

              {/* Stats Grid */}
              <View style={modalStyles.impactStatsGrid}>
                <View style={[modalStyles.impactStatCard, { backgroundColor: isDarkMode ? "#7c3aed30" : "#ede9fe" }]}>
                  <MaterialCommunityIcons name="currency-php" size={22} color="#8b5cf6" />
                  <Text style={[modalStyles.impactStatValue, { color: themeStyles.text }]}>₱1,482</Text>
                  <Text style={[modalStyles.impactStatLabel, { color: themeStyles.subtext }]}>Money Saved</Text>
                </View>
                <View style={[modalStyles.impactStatCard, { backgroundColor: isDarkMode ? "#0369a130" : "#e0f2fe" }]}>
                  <MaterialCommunityIcons name="leaf" size={22} color="#0ea5e9" />
                  <Text style={[modalStyles.impactStatValue, { color: themeStyles.text }]}>186 kg</Text>
                  <Text style={[modalStyles.impactStatLabel, { color: themeStyles.subtext }]}>CO₂ Reduced</Text>
                </View>
              </View>

              {/* Monthly Breakdown */}
              <Text style={[modalStyles.impactSectionTitle, { color: themeStyles.text }]}>Monthly Breakdown</Text>
              <View style={[modalStyles.impactBreakdownCard, { backgroundColor: isDarkMode ? "#1f2937" : "#f9fafb", borderColor: themeStyles.border }]}>
                {[
                  { month: "November", saved: "247 kWh", money: "₱1,482", co2: "186 kg" },
                  { month: "October", saved: "198 kWh", money: "₱1,188", co2: "149 kg" },
                  { month: "September", saved: "215 kWh", money: "₱1,290", co2: "162 kg" },
                ].map((item, index) => (
                  <View key={index} style={[modalStyles.breakdownRow, index < 2 && { borderBottomWidth: 1, borderBottomColor: themeStyles.border }]}>
                    <Text style={[modalStyles.breakdownMonth, { color: themeStyles.text }]}>{item.month}</Text>
                    <View style={modalStyles.breakdownStats}>
                      <View style={modalStyles.breakdownStat}>
                        <MaterialCommunityIcons name="lightning-bolt" size={14} color="#10b981" />
                        <Text style={[modalStyles.breakdownValue, { color: themeStyles.text }]}>{item.saved}</Text>
                      </View>
                      <View style={modalStyles.breakdownStat}>
                        <MaterialCommunityIcons name="currency-php" size={14} color="#8b5cf6" />
                        <Text style={[modalStyles.breakdownValue, { color: themeStyles.text }]}>{item.money}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              {/* Environmental Impact */}
              <Text style={[modalStyles.impactSectionTitle, { color: themeStyles.text }]}>Environmental Impact</Text>
              <View style={[modalStyles.envImpactCard, { backgroundColor: isDarkMode ? "#065f4620" : "#ecfdf5" }]}>
                <View style={modalStyles.envImpactRow}>
                  <View style={[modalStyles.envImpactIcon, { backgroundColor: "#10b98130" }]}>
                    <MaterialCommunityIcons name="tree" size={24} color="#10b981" />
                  </View>
                  <View style={modalStyles.envImpactInfo}>
                    <Text style={[modalStyles.envImpactValue, { color: themeStyles.text }]}>8 Trees</Text>
                    <Text style={[modalStyles.envImpactLabel, { color: themeStyles.subtext }]}>Equivalent CO₂ absorbed annually</Text>
                  </View>
                </View>
                <View style={modalStyles.envImpactRow}>
                  <View style={[modalStyles.envImpactIcon, { backgroundColor: "#0ea5e930" }]}>
                    <MaterialCommunityIcons name="car" size={24} color="#0ea5e9" />
                  </View>
                  <View style={modalStyles.envImpactInfo}>
                    <Text style={[modalStyles.envImpactValue, { color: themeStyles.text }]}>742 km</Text>
                    <Text style={[modalStyles.envImpactLabel, { color: themeStyles.subtext }]}>Car emissions offset</Text>
                  </View>
                </View>
              </View>

              {/* Share Button */}
              <TouchableOpacity style={modalStyles.shareImpactBtn} onPress={() => Alert.alert("Share", "Share your impact on social media!")}>
                <Feather name="share-2" size={18} color="#fff" />
                <Text style={modalStyles.shareImpactText}>Share Your Impact</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  header: { marginBottom: 12 },
  title: { fontSize: 22, fontWeight: "700" },
  subtitle: { fontSize: 13, marginTop: 4 },

  // Profile Header
  profileHeader: {
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  profileHeaderContent: {
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 12,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
  },
  avatarText: { color: "#fff", fontSize: 32, fontWeight: "700" },
  editAvatarBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#10b981",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 12,
  },
  membershipBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  membershipText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    marginTop: 20,
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  statLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
  },

  // Quick Actions
  quickActionsContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 12,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickActionCard: {
    width: (SCREEN_WIDTH - 42) / 2,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: "600",
  },

  // Cards
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  cardTitleRow: { flexDirection: "row", alignItems: "center" },
  cardIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", marginLeft: 10 },
  viewAllText: { fontSize: 13, color: "#3b82f6", fontWeight: "600" },

  // Impact Grid
  impactGrid: {
    flexDirection: "row",
    gap: 10,
  },
  impactCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  impactValue: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 8,
  },
  impactLabel: {
    fontSize: 11,
    marginTop: 2,
    textAlign: "center",
  },

  // Tabs
  tabButtons: { flexDirection: "row", gap: 4 },
  tabBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  tabBtnActive: { backgroundColor: "#3b82f6" },
  tabText: { color: "#64748b", fontSize: 12, fontWeight: "600" },
  tabTextActive: { color: "#fff", fontWeight: "700" },

  cardContent: { marginTop: 4 },
  smallMuted: { fontSize: 11, marginTop: 2 },

  // Achievements
  achievementRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  achievementIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  achievementTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  achievementTitle: { fontSize: 14, fontWeight: "600" },
  earnedBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#10b981",
    alignItems: "center",
    justifyContent: "center",
  },
  achievementProgressRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  progressTrack: { height: 6, backgroundColor: "#e5e7eb", borderRadius: 6, overflow: "hidden", marginRight: 8 },
  progressFill: { height: "100%", backgroundColor: "#8b5cf6", borderRadius: 6 },
  progressFillGradient: { height: "100%", borderRadius: 6 },
  progressPercent: { fontSize: 11, minWidth: 30 },
  pointsBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    minWidth: 36,
    alignItems: "center",
  },

  // Community
  communityGrid: { flexDirection: "row", gap: 10 },
  communityCard: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  communityNumber: { fontSize: 22, fontWeight: "700", marginTop: 6 },
  challengeBox: { padding: 14, borderRadius: 14, marginTop: 12 },
  challengeHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  challengeTitle: { fontSize: 14, fontWeight: "600" },
  challengeDesc: { fontSize: 13, marginBottom: 8 },
  challengeProgressRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  inviteBtn: { marginTop: 14, borderRadius: 12, overflow: "hidden" },
  inviteBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },
  inviteBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },

  // Subscription Card
  subscriptionCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    overflow: "hidden",
  },
  subscriptionGradient: {
    padding: 18,
  },
  subscriptionContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subscriptionBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  subscriptionBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  subscriptionTitle: { color: "#fff", fontSize: 17, fontWeight: "700" },
  subscriptionDesc: { color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 2 },

  // Settings
  settingsContainer: { marginTop: 4 },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  settingLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingTitle: { fontSize: 14, fontWeight: "600" },
  settingDesc: { fontSize: 12, marginTop: 2 },

  // Sign Out
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 12,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  signOutText: { color: "#ef4444", fontSize: 15, fontWeight: "600" },
  versionText: {
    textAlign: "center",
    fontSize: 12,
    marginBottom: 20,
  },
});

// Modal styles
const modalStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  sheet: { padding: 16, borderTopLeftRadius: 12, borderTopRightRadius: 12, minHeight: 260 },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  label: { fontSize: 13, marginTop: 8 },
  input: { borderWidth: 1, borderRadius: 8, padding: 10, marginTop: 6 },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  btn: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8 },
  
  // Full sheet modal
  fullSheet: { 
    flex: 1, 
    marginTop: 60, 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    padding: 20,
  },
  modalHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  modalTitle: { fontSize: 20, fontWeight: "700" },
  
  // Energy Goals
  goalCard: { padding: 16, borderRadius: 16, marginBottom: 14 },
  goalHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  goalIconBg: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
  goalTitle: { fontSize: 16, fontWeight: "600" },
  goalProgress: { flexDirection: "row", alignItems: "baseline", marginBottom: 10 },
  goalCurrent: { fontSize: 28, fontWeight: "700" },
  goalTarget: { fontSize: 14, marginLeft: 4 },
  goalProgressBar: { height: 8, backgroundColor: "rgba(0,0,0,0.1)", borderRadius: 4, overflow: "hidden" },
  goalProgressFill: { height: "100%", borderRadius: 4 },
  goalPercent: { fontSize: 13, fontWeight: "600", marginTop: 8 },
  editGoalBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: "#3b82f6", 
    padding: 14, 
    borderRadius: 12, 
    marginTop: 10,
    gap: 8,
  },
  editGoalText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  
  // Usage History
  historyStats: { flexDirection: "row", gap: 12, marginBottom: 20 },
  historyStat: { flex: 1, padding: 14, borderRadius: 14, alignItems: "center" },
  historyStatValue: { fontSize: 18, fontWeight: "700" },
  historyStatLabel: { fontSize: 11, marginTop: 4, textAlign: "center" },
  chartTitle: { fontSize: 16, fontWeight: "600", marginBottom: 12 },
  chartContainer: { flexDirection: "row", justifyContent: "space-between", height: 120, alignItems: "flex-end", paddingBottom: 30 },
  chartBar: { flex: 1, alignItems: "center", marginHorizontal: 4 },
  chartBarFill: { width: "70%", borderRadius: 4, minHeight: 10 },
  chartBarLabel: { fontSize: 10, marginTop: 6, position: "absolute", bottom: -20 },
  chartBarValue: { fontSize: 10, fontWeight: "600", position: "absolute", top: -16 },
  peakRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1 },
  peakDay: { fontSize: 14, fontWeight: "500" },
  peakBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, gap: 4 },
  peakTime: { fontSize: 12, fontWeight: "500" },
  
  // Smart Schedules
  scheduleCard: { padding: 14, borderRadius: 14, marginBottom: 12, borderWidth: 1 },
  scheduleTop: { flexDirection: "row", alignItems: "center" },
  scheduleIconBg: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
  scheduleInfo: { flex: 1 },
  scheduleDevice: { fontSize: 15, fontWeight: "600" },
  scheduleAction: { fontSize: 12, marginTop: 2 },
  scheduleBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: "#e5e7eb" },
  repeatBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  scheduleActions: { flexDirection: "row", gap: 12 },
  scheduleActionBtn: { padding: 8 },
  addScheduleBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: "#8b5cf6", 
    padding: 14, 
    borderRadius: 12, 
    marginTop: 10,
    gap: 8,
  },
  addScheduleText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  
  // Reports
  reportCard: { borderRadius: 16, marginBottom: 16, overflow: "hidden", borderWidth: 1 },
  reportHeader: { flexDirection: "row", alignItems: "center", padding: 14, gap: 10 },
  reportTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  reportContent: { padding: 14 },
  reportRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  reportLabel: { fontSize: 13 },
  reportValue: { fontSize: 14, fontWeight: "600" },
  suggestionsCard: { padding: 16, borderRadius: 14, marginBottom: 16 },
  suggestionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  suggestionTitle: { fontSize: 15, fontWeight: "600" },
  suggestionText: { fontSize: 13, lineHeight: 22 },
  downloadBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: "#10b981", 
    padding: 14, 
    borderRadius: 12, 
    marginTop: 10,
    marginBottom: 30,
    gap: 8,
  },
  downloadText: { color: "#fff", fontSize: 15, fontWeight: "600" },

  // Energy Impact Modal
  impactSummary: { alignItems: "center", marginBottom: 20 },
  impactSummaryCard: { 
    width: "100%", 
    padding: 24, 
    borderRadius: 20, 
    alignItems: "center",
  },
  impactIconCircle: { 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    alignItems: "center", 
    justifyContent: "center", 
    marginBottom: 12,
  },
  impactBigValue: { fontSize: 36, fontWeight: "700" },
  impactBigLabel: { fontSize: 14, marginTop: 4 },
  impactSubtext: { fontSize: 12, marginTop: 2 },
  impactStatsGrid: { flexDirection: "row", gap: 12, marginBottom: 24 },
  impactStatCard: { 
    flex: 1, 
    padding: 16, 
    borderRadius: 16, 
    alignItems: "center",
  },
  impactStatValue: { fontSize: 20, fontWeight: "700", marginTop: 8 },
  impactStatLabel: { fontSize: 12, marginTop: 4 },
  impactSectionTitle: { fontSize: 16, fontWeight: "600", marginBottom: 12 },
  impactBreakdownCard: { borderRadius: 16, borderWidth: 1, marginBottom: 24, overflow: "hidden" },
  breakdownRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14 },
  breakdownMonth: { fontSize: 15, fontWeight: "500" },
  breakdownStats: { flexDirection: "row", gap: 16 },
  breakdownStat: { flexDirection: "row", alignItems: "center", gap: 4 },
  breakdownValue: { fontSize: 13, fontWeight: "500" },
  envImpactCard: { borderRadius: 16, padding: 16, marginBottom: 24 },
  envImpactRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  envImpactIcon: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", marginRight: 14 },
  envImpactInfo: { flex: 1 },
  envImpactValue: { fontSize: 18, fontWeight: "700" },
  envImpactLabel: { fontSize: 12, marginTop: 2 },
  shareImpactBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: "#3b82f6", 
    padding: 14, 
    borderRadius: 12, 
    marginBottom: 30,
    gap: 8,
  },
  shareImpactText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
