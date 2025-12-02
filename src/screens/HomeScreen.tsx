import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ScrollView,
  Modal,
  TouchableWithoutFeedback,
  FlatList,
  Animated,
  Dimensions,
  Switch,
  Easing,
  TextInput,
} from "react-native";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { WeeklyChart } from "../components/WeeklyChart";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../navigation/AuthContext";
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from "react-native-svg";
import {
  generateRandomEnergyData,
  generateWeeklyData,
  formatCurrency,
  EnergyData,
} from "../utils/energyData";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Animated Circle Component for Progress
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type NotificationItem = {
  id: number;
  title: string;
  message: string;
  timestamp: string;
  read?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
  color?: string;
};

type EnergySource = {
  source: string;
  percentage: number;
  color: string;
};

type StatData = {
  period: string;
  usage: string;
  cost: string;
  savings: string;
};

type CarbonData = {
  thisMonth: number;
  reduction: number;
  treesEquivalent: number;
};

type QuickDevice = {
  id: string;
  name: string;
  room: string;
  icon: string;
  isOn: boolean;
  consumption: number;
};

type SmartSuggestion = {
  id: string;
  title: string;
  message: string;
  icon: string;
  color: string;
  action: string;
};

type ScheduleItem = {
  id: string;
  device: string;
  time: string;
  action: string;
  icon: string;
};

type Props = { isDarkMode?: boolean };

export default function HomeScreen({ isDarkMode = false }: Props) {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const currency: "PHP" | "USD" = "PHP";
  
  // Get user's first name for greeting
  const userName = user?.name?.split(' ')[0] || 'User';
  const [energyData, setEnergyData] = useState<EnergyData>(
    generateRandomEnergyData()
  );
  const [weeklyData] = useState(generateWeeklyData());
  const [lastAlertShown, setLastAlertShown] = useState(false);
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [selectedTab, setSelectedTab] = useState<"Today" | "Week" | "Month">("Today");

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const progressAnims = useRef<Animated.Value[]>([]);

  // Energy source data
  const energySourceData: EnergySource[] = [
    { source: "Solar", percentage: 45, color: "#eab308" },
    { source: "Wind", percentage: 30, color: "#06b6d4" },
    { source: "Grid", percentage: 25, color: "#6b7280" },
  ];

  // Carbon footprint data
  const carbonData: CarbonData = {
    thisMonth: 42,
    reduction: 18,
    treesEquivalent: 3,
  };

  // Stats data for tabs
  const statsData: StatData[] = [
    { period: "Today", usage: "28.5 kWh", cost: "₱171", savings: "12%" },
    { period: "Week", usage: "185.2 kWh", cost: "₱1,111", savings: "8%" },
    { period: "Month", usage: "720.5 kWh", cost: "₱4,323", savings: "15%" },
  ];

  // Quick Device Control Data
  const [quickDevices, setQuickDevices] = useState<QuickDevice[]>([
    { id: "1", name: "Living Room AC", room: "Living Room", icon: "snowflake", isOn: true, consumption: 1200 },
    { id: "2", name: "Smart TV", room: "Living Room", icon: "tv", isOn: false, consumption: 150 },
    { id: "3", name: "Bedroom Light", room: "Bedroom", icon: "sun", isOn: true, consumption: 60 },
    { id: "4", name: "Kitchen Fridge", room: "Kitchen", icon: "thermometer", isOn: true, consumption: 200 },
  ]);

  // Smart Suggestions
  const smartSuggestions: SmartSuggestion[] = [
    {
      id: "1",
      title: "AC Running Long",
      message: "Your Aircon has been running for 3 hours. Consider switching to Eco Mode to save up to 20%.",
      icon: "alert-circle",
      color: "#f59e0b",
      action: "Switch to Eco Mode",
    },
    {
      id: "2",
      title: "Peak Hours Alert",
      message: "Electricity rates are higher between 6-9 PM. Schedule heavy appliances for off-peak hours.",
      icon: "clock",
      color: "#ef4444",
      action: "View Schedule",
    },
  ];

  // Upcoming Schedules
  const upcomingSchedules: ScheduleItem[] = [
    { id: "1", device: "Living Room AC", time: "6:00 PM", action: "Turn On", icon: "snowflake" },
    { id: "2", device: "Bedroom Light", time: "10:00 PM", action: "Turn Off", icon: "sun" },
    { id: "3", device: "Water Heater", time: "6:30 AM", action: "Turn On", icon: "droplet" },
  ];

  // Energy Goal Data
  const [energyGoal, setEnergyGoal] = useState({
    daily: { target: 35, current: 28.5, unit: "kWh" },
    weekly: { target: 200, current: 145, unit: "kWh" },
  });
  
  // Modal states
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showSchedulesModal, setShowSchedulesModal] = useState(false);
  const [tempDailyGoal, setTempDailyGoal] = useState("35");
  const [tempWeeklyGoal, setTempWeeklyGoal] = useState("200");

  // Animated circle progress
  const circleProgressAnim = useRef(new Animated.Value(0)).current;
  const goalProgressAnim = useRef(new Animated.Value(0)).current;

  // Initialize progress animations
  if (progressAnims.current.length === 0) {
    energySourceData.forEach(() => {
      progressAnims.current.push(new Animated.Value(0));
    });
  }

  useEffect(() => {
    // Run entrance animations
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
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate progress bars
    energySourceData.forEach((source, index) => {
      Animated.timing(progressAnims.current[index], {
        toValue: source.percentage,
        duration: 1000,
        delay: 500 + index * 100,
        useNativeDriver: false,
      }).start();
    });

    // Animate circle progress
    Animated.timing(circleProgressAnim, {
      toValue: energyData.percentageUsed,
      duration: 1500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    // Animate goal progress
    Animated.timing(goalProgressAnim, {
      toValue: (energyGoal.daily.current / energyGoal.daily.target) * 100,
      duration: 1200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, []);

  // Toggle device function
  const toggleDevice = (deviceId: string) => {
    setQuickDevices(prev =>
      prev.map(device =>
        device.id === deviceId ? { ...device, isOn: !device.isOn } : device
      )
    );
  };

  // Get usage level
  const getUsageLevel = (percentage: number) => {
    if (percentage <= 50) return { level: "Low", color: "#10b981" };
    if (percentage <= 75) return { level: "Medium", color: "#f59e0b" };
    return { level: "High", color: "#ef4444" };
  };

  // Get time of day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const [modalNotifications, setModalNotifications] = useState<NotificationItem[]>(
    [
      {
        id: 1,
        title: "High Energy Usage",
        message: "Your usage reached 82% — consider switching off unused devices.",
        timestamp: "2h ago",
        read: false,
        icon: "warning-outline",
        color: "#ef4444",
      },
      {
        id: 2,
        title: "Weekly Goal",
        message: "You saved 8% this week. Nice work!",
        timestamp: "1d ago",
        read: true,
        icon: "checkmark-circle-outline",
        color: "#10b981",
      },
    ]
  );

  const colors = {
    bg: isDarkMode ? "#111827" : "#F5F7FA",
    text: isDarkMode ? "#F8FAFC" : "#0F172A",
    subtext: isDarkMode ? "#9CA3AF" : "#64748B",
    card: isDarkMode ? "#1E293B" : "#FFFFFF",
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const newData = generateRandomEnergyData(energyData.usedToday);
      setEnergyData(newData);

      if (newData.percentageUsed > 80 && !lastAlertShown) {
        Alert.alert(
          `⚠️ High Energy Usage Alert\n\nYour energy usage is at ${newData.percentageUsed}%! Consider turning off unused devices.`
        );
        setLastAlertShown(true);
      } else if (newData.percentageUsed <= 80) {
        setLastAlertShown(false);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [energyData.usedToday, lastAlertShown]);

  const onRefresh = () => setEnergyData(generateRandomEnergyData());
  const openNotifPanel = () => setNotifModalVisible(true);
  const closeNotifPanel = () => setNotifModalVisible(false);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ---------- TOP HEADER ---------- */}
        <View style={styles.topHeaderRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.text }]}>
              {getGreeting()},
              {"\n"}{userName}
            </Text>
            <Text style={[styles.subHeader, { color: colors.subtext }]}>
              Here's your energy overview
            </Text>
          </View>

          <TouchableOpacity
            style={styles.smallIconBtn}
            onPress={openNotifPanel}
            accessibilityLabel="Open notifications"
          >
            <Ionicons name="notifications-outline" size={22} color="#10b981" />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>

        {/* ---------- DYNAMIC ENERGY SUMMARY CARD ---------- */}
        <LinearGradient
          colors={isDarkMode ? ["#065f46", "#064e3b"] : ["#10b981", "#059669"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.energySummaryCard}
        >
          <View style={styles.energySummaryHeader}>
            <View>
              <Text style={styles.energySummaryTitle}>Today's Usage</Text>
              <Text style={styles.energySummaryValue}>{energyData.usedToday} kWh</Text>
            </View>
            <View style={[styles.usageLevelBadge, { backgroundColor: getUsageLevel(energyData.percentageUsed).color + "30" }]}>
              <View style={[styles.usageLevelDot, { backgroundColor: getUsageLevel(energyData.percentageUsed).color }]} />
              <Text style={[styles.usageLevelText, { color: "#fff" }]}>
                {getUsageLevel(energyData.percentageUsed).level}
              </Text>
            </View>
          </View>

          {/* Animated Progress Circle */}
          <View style={styles.circleProgressContainer}>
            <Svg width={140} height={140} style={styles.circleSvg}>
              <Defs>
                <SvgGradient id="circleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
                  <Stop offset="100%" stopColor="#fff" stopOpacity="0.5" />
                </SvgGradient>
              </Defs>
              {/* Background Circle */}
              <Circle
                cx="70"
                cy="70"
                r="58"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="12"
                fill="none"
              />
              {/* Progress Circle */}
              <AnimatedCircle
                cx="70"
                cy="70"
                r="58"
                stroke="url(#circleGrad)"
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 58}`}
                strokeDashoffset={circleProgressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: [2 * Math.PI * 58, 0],
                })}
                transform="rotate(-90 70 70)"
              />
            </Svg>
            <View style={styles.circleCenter}>
              <Text style={styles.circlePercentage}>{energyData.percentageUsed}%</Text>
              <Text style={styles.circleLabel}>Used</Text>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.energySummaryStats}>
            <View style={styles.energySummaryStat}>
              <Feather name="zap" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.energyStatValue}>{energyData.remaining} kWh</Text>
              <Text style={styles.energyStatLabel}>Remaining</Text>
            </View>
            <View style={styles.energySummaryDivider} />
            <View style={styles.energySummaryStat}>
              <Feather name="dollar-sign" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.energyStatValue}>{formatCurrency(energyData.cost, currency)}</Text>
              <Text style={styles.energyStatLabel}>Est. Cost</Text>
            </View>
            <View style={styles.energySummaryDivider} />
            <View style={styles.energySummaryStat}>
              <Feather name="trending-down" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.energyStatValue}>{energyData.savedPercentage}%</Text>
              <Text style={styles.energyStatLabel}>Saved</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ---------- QUICK DEVICE CONTROL ---------- */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <View style={[styles.cardIconBg, { backgroundColor: isDarkMode ? "#3b82f630" : "#dbeafe" }]}>
                <Feather name="cpu" size={16} color="#3b82f6" />
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Quick Controls</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate("Devices")}>
              <Text style={styles.viewAllBtn}>View All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickDevicesScroll}>
            {quickDevices.map((device) => (
              <TouchableOpacity
                key={device.id}
                style={[
                  styles.quickDeviceCard,
                  { 
                    backgroundColor: device.isOn 
                      ? (isDarkMode ? "#10b98120" : "#d1fae5") 
                      : (isDarkMode ? "#374151" : "#f3f4f6"),
                    borderColor: device.isOn ? "#10b981" : "transparent",
                  }
                ]}
                onPress={() => toggleDevice(device.id)}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.quickDeviceIcon,
                  { backgroundColor: device.isOn ? "#10b981" : (isDarkMode ? "#4b5563" : "#d1d5db") }
                ]}>
                  <Feather name={device.icon as any} size={18} color="#fff" />
                </View>
                <Text style={[styles.quickDeviceName, { color: colors.text }]} numberOfLines={1}>
                  {device.name}
                </Text>
                <Text style={[styles.quickDeviceRoom, { color: colors.subtext }]}>{device.room}</Text>
                <View style={styles.quickDeviceToggle}>
                  <View style={[
                    styles.toggleIndicator,
                    { backgroundColor: device.isOn ? "#10b981" : "#9ca3af" }
                  ]}>
                    <Text style={styles.toggleText}>{device.isOn ? "ON" : "OFF"}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ---------- SMART SUGGESTIONS ---------- */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <View style={[styles.cardIconBg, { backgroundColor: isDarkMode ? "#f59e0b30" : "#fef3c7" }]}>
                <Feather name="zap" size={16} color="#f59e0b" />
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Smart Suggestions</Text>
            </View>
          </View>

          {smartSuggestions.map((suggestion) => (
            <View key={suggestion.id} style={[styles.suggestionCard, { borderLeftColor: suggestion.color }]}>
              <View style={[styles.suggestionIcon, { backgroundColor: suggestion.color + "20" }]}>
                <Feather name={suggestion.icon as any} size={18} color={suggestion.color} />
              </View>
              <View style={styles.suggestionContent}>
                <Text style={[styles.suggestionTitle, { color: colors.text }]}>{suggestion.title}</Text>
                <Text style={[styles.suggestionMessage, { color: colors.subtext }]}>{suggestion.message}</Text>
                <TouchableOpacity style={[styles.suggestionAction, { backgroundColor: suggestion.color + "15" }]}>
                  <Text style={[styles.suggestionActionText, { color: suggestion.color }]}>{suggestion.action}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* ---------- ENERGY GOAL TRACKER ---------- */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <View style={[styles.cardIconBg, { backgroundColor: isDarkMode ? "#8b5cf630" : "#ede9fe" }]}>
                <Feather name="target" size={16} color="#8b5cf6" />
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Energy Goal</Text>
            </View>
            <TouchableOpacity onPress={() => {
              setTempDailyGoal(energyGoal.daily.target.toString());
              setTempWeeklyGoal(energyGoal.weekly.target.toString());
              setShowGoalModal(true);
            }}>
              <Text style={styles.viewAllBtn}>Set Goal</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.goalContent}>
            <View style={styles.goalHeader}>
              <Text style={[styles.goalLabel, { color: colors.subtext }]}>Daily Target</Text>
              <Text style={[styles.goalProgress, { color: colors.text }]}>
                {energyGoal.daily.current} / {energyGoal.daily.target} {energyGoal.daily.unit}
              </Text>
            </View>
            
            <View style={styles.goalProgressBar}>
              <Animated.View
                style={[
                  styles.goalProgressFill,
                  {
                    width: goalProgressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ["0%", "100%"],
                    }),
                    backgroundColor: (energyGoal.daily.current / energyGoal.daily.target) > 0.9 ? "#ef4444" : "#8b5cf6",
                  },
                ]}
              />
            </View>

            <View style={[styles.goalMessage, { backgroundColor: isDarkMode ? "#10b98120" : "#d1fae5" }]}>
              <Feather name="check-circle" size={16} color="#10b981" />
              <Text style={[styles.goalMessageText, { color: "#10b981" }]}>
                Great job! You're on track to meet your daily goal.
              </Text>
            </View>
          </View>
        </View>

        {/* ---------- SMART SCHEDULES OVERVIEW ---------- */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <View style={[styles.cardIconBg, { backgroundColor: isDarkMode ? "#06b6d430" : "#cffafe" }]}>
                <Feather name="calendar" size={16} color="#06b6d4" />
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Upcoming Schedules</Text>
            </View>
            <TouchableOpacity onPress={() => setShowSchedulesModal(true)}>
              <Text style={styles.viewAllBtn}>View All</Text>
            </TouchableOpacity>
          </View>

          {upcomingSchedules.map((schedule, index) => (
            <View 
              key={schedule.id} 
              style={[
                styles.scheduleItem,
                index < upcomingSchedules.length - 1 && { borderBottomWidth: 1, borderBottomColor: isDarkMode ? "#374151" : "#f3f4f6" }
              ]}
            >
              <View style={[styles.scheduleIcon, { backgroundColor: isDarkMode ? "#06b6d420" : "#cffafe" }]}>
                <Feather name={schedule.icon as any} size={16} color="#06b6d4" />
              </View>
              <View style={styles.scheduleInfo}>
                <Text style={[styles.scheduleDevice, { color: colors.text }]}>{schedule.device}</Text>
                <Text style={[styles.scheduleAction, { color: colors.subtext }]}>{schedule.action}</Text>
              </View>
              <View style={styles.scheduleTime}>
                <Feather name="clock" size={12} color={colors.subtext} />
                <Text style={[styles.scheduleTimeText, { color: colors.text }]}>{schedule.time}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ---------- WEEKLY TREND ---------- */}
        <View style={[styles.weeklyCard, { backgroundColor: colors.card }]}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="bar-chart-outline" size={20} color="#10b981" />
            <Text style={[styles.weeklyTitle, { color: colors.text }]}>
              Weekly Usage Trend
            </Text>
          </View>

          <View style={styles.chartCenter}>
            <WeeklyChart data={weeklyData} />
          </View>
        </View>

        {/* ---------- ENERGY SOURCES ---------- */}
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.cardHeaderRow}>
            <Ionicons name="sunny-outline" size={20} color="#10b981" />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Energy Sources
            </Text>
          </View>

          <View style={styles.sourcesContainer}>
            {energySourceData.map((source, index) => (
              <View key={source.source} style={styles.sourceRow}>
                <View style={styles.sourceLeft}>
                  {source.source === "Solar" && (
                    <Ionicons name="sunny" size={16} color="#eab308" />
                  )}
                  {source.source === "Wind" && (
                    <Ionicons name="leaf" size={16} color="#06b6d4" />
                  )}
                  {source.source === "Grid" && (
                    <Ionicons name="flash" size={16} color="#6b7280" />
                  )}
                  <Text style={[styles.sourceText, { color: colors.text }]}>
                    {source.source}
                  </Text>
                </View>
                <View style={styles.sourceRight}>
                  <View style={styles.sourceBarBg}>
                    <Animated.View
                      style={[
                        styles.sourceBarFill,
                        {
                          backgroundColor: source.color,
                          width: progressAnims.current[index].interpolate({
                            inputRange: [0, 100],
                            outputRange: ["0%", "100%"],
                          }),
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.sourcePercent, { color: colors.text }]}>
                    {source.percentage}%
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* ---------- CARBON FOOTPRINT ---------- */}
        <Animated.View
          style={[
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={isDarkMode ? ["#064e3b", "#065f46"] : ["#ecfdf5", "#d1fae5"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.carbonCard}
          >
            <View style={styles.cardHeaderRow}>
              <Ionicons name="leaf" size={20} color="#059669" />
              <Text style={[styles.cardTitle, { color: isDarkMode ? "#fff" : colors.text }]}>
                Carbon Footprint Tracker
              </Text>
            </View>

            <View style={styles.carbonStats}>
              <View style={styles.carbonCol}>
                <Animated.Text
                  style={[
                    styles.carbonValue,
                    { transform: [{ scale: scaleAnim }] },
                  ]}
                >
                  {carbonData.thisMonth} kg
                </Animated.Text>
                <Text style={[styles.carbonLabel, { color: isDarkMode ? "#a7f3d0" : colors.subtext }]}>
                  CO₂ This Month
                </Text>
              </View>
              <View style={styles.carbonCol}>
                <Animated.Text
                  style={[
                    styles.carbonValue,
                    { transform: [{ scale: scaleAnim }] },
                  ]}
                >
                  -{carbonData.reduction}%
                </Animated.Text>
                <Text style={[styles.carbonLabel, { color: isDarkMode ? "#a7f3d0" : colors.subtext }]}>
                  vs Last Month
                </Text>
              </View>
            </View>

            <View style={[styles.treeBadge, { backgroundColor: isDarkMode ? "#065f46" : "#bbf7d0" }]}>
              <Text style={[styles.treeText, { color: isDarkMode ? "#d1fae5" : "#166534" }]}>
                🌳 Your savings equal planting {carbonData.treesEquivalent} trees this month!
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ---------- ENERGY STATISTICS (TABS) ---------- */}
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: colors.card },
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 16 }]}>
            Energy Statistics
          </Text>

          {/* Tab Buttons */}
          <View style={styles.tabContainer}>
            {(["Today", "Week", "Month"] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.tabButton,
                  selectedTab === tab && styles.tabButtonActive,
                ]}
                onPress={() => setSelectedTab(tab)}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: selectedTab === tab ? "#fff" : colors.subtext },
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab Content */}
          {statsData
            .filter((stat) => stat.period === selectedTab)
            .map((stat) => (
              <View key={stat.period} style={styles.statsContent}>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.subtext }]}>
                    Usage
                  </Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {stat.usage}
                  </Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.subtext }]}>
                    Cost
                  </Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {stat.cost}
                  </Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.subtext }]}>
                    Savings
                  </Text>
                  <View style={styles.savingsRow}>
                    <Ionicons name="leaf" size={16} color="#059669" />
                    <Text style={styles.savingsValue}>{stat.savings}</Text>
                  </View>
                </View>
              </View>
            ))}
        </Animated.View>
      </ScrollView>

      {/* ---------- FLOATING REFRESH BUTTON ---------- */}
      <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
        <Ionicons name="refresh" size={26} color="#fff" />
      </TouchableOpacity>

      {/* ---------- NOTIFICATIONS PANEL (MODAL) ---------- */}
      <Modal
        visible={notifModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeNotifPanel}
      >
        <TouchableWithoutFeedback onPress={closeNotifPanel}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback /* stops propagation so tapping inside won't close */>
              <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: colors.text }]}>
                    Notifications
                  </Text>
                  <TouchableOpacity onPress={closeNotifPanel} style={styles.modalCloseBtn}>
                    <Ionicons name="close" size={20} color={colors.subtext} />
                  </TouchableOpacity>
                </View>

                <FlatList
                  data={modalNotifications}
                  keyExtractor={(item) => item.id.toString()}
                  style={{ maxHeight: 320 }}
                  renderItem={({ item }) => (
                    <View style={[styles.notificationCardSmall, { backgroundColor: colors.card, borderLeftColor: item.color || "#ddd" }]}>
                      <View style={styles.notifContent}>
                        <View style={[styles.notifIcon, { backgroundColor: (item.color || "#000") + "20" }]}>
                          <Ionicons name={item.icon || "notifications-outline"} size={18} color={item.color || "#10b981"} />
                        </View>
                        <View style={styles.notifText}>
                          <Text style={[styles.notifTitle, { color: colors.text, fontWeight: item.read ? "400" : "600" }]}>
                            {item.title}
                          </Text>
                          <Text style={[styles.notifMessage, { color: colors.subtext }]}>
                            {item.message}
                          </Text>
                          <Text style={[styles.notifTime, { color: colors.subtext }]}>
                            {item.timestamp}
                          </Text>
                        </View>
                      </View>
                    </View>
                  )}
                  ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ---------- SET GOAL MODAL ---------- */}
      <Modal
        visible={showGoalModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowGoalModal(false)}
      >
        <View style={styles.goalModalOverlay}>
          <View style={[styles.goalModalContainer, { backgroundColor: colors.card }]}>
            <View style={styles.goalModalHeader}>
              <Text style={[styles.goalModalTitle, { color: colors.text }]}>Set Energy Goals</Text>
              <TouchableOpacity onPress={() => setShowGoalModal(false)}>
                <Feather name="x" size={24} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <View style={styles.goalInputSection}>
              <Text style={[styles.goalInputLabel, { color: colors.text }]}>Daily Goal (kWh)</Text>
              <TextInput
                style={[styles.goalInput, { backgroundColor: isDarkMode ? "#374151" : "#f3f4f6", color: colors.text }]}
                value={tempDailyGoal}
                onChangeText={setTempDailyGoal}
                keyboardType="numeric"
                placeholder="Enter daily goal"
                placeholderTextColor={colors.subtext}
              />
            </View>

            <View style={styles.goalInputSection}>
              <Text style={[styles.goalInputLabel, { color: colors.text }]}>Weekly Goal (kWh)</Text>
              <TextInput
                style={[styles.goalInput, { backgroundColor: isDarkMode ? "#374151" : "#f3f4f6", color: colors.text }]}
                value={tempWeeklyGoal}
                onChangeText={setTempWeeklyGoal}
                keyboardType="numeric"
                placeholder="Enter weekly goal"
                placeholderTextColor={colors.subtext}
              />
            </View>

            <View style={styles.goalModalButtons}>
              <TouchableOpacity 
                style={[styles.goalModalBtn, { backgroundColor: isDarkMode ? "#374151" : "#e5e7eb" }]}
                onPress={() => setShowGoalModal(false)}
              >
                <Text style={[styles.goalModalBtnText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.goalModalBtn, { backgroundColor: "#8b5cf6" }]}
                onPress={() => {
                  const daily = parseFloat(tempDailyGoal) || 35;
                  const weekly = parseFloat(tempWeeklyGoal) || 200;
                  setEnergyGoal(prev => ({
                    ...prev,
                    daily: { ...prev.daily, target: daily },
                    weekly: { ...prev.weekly, target: weekly },
                  }));
                  setShowGoalModal(false);
                  Alert.alert("Success", "Energy goals updated successfully!");
                }}
              >
                <Text style={[styles.goalModalBtnText, { color: "#fff" }]}>Save Goals</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ---------- ALL SCHEDULES MODAL ---------- */}
      <Modal
        visible={showSchedulesModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSchedulesModal(false)}
      >
        <View style={styles.schedulesModalOverlay}>
          <View style={[styles.schedulesModalContainer, { backgroundColor: colors.card }]}>
            <View style={styles.schedulesModalHeader}>
              <Text style={[styles.schedulesModalTitle, { color: colors.text }]}>All Schedules</Text>
              <TouchableOpacity onPress={() => setShowSchedulesModal(false)}>
                <Feather name="x" size={24} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {upcomingSchedules.map((schedule, index) => (
                <View 
                  key={schedule.id} 
                  style={[
                    styles.scheduleModalItem,
                    { backgroundColor: isDarkMode ? "#374151" : "#f9fafb" }
                  ]}
                >
                  <View style={[styles.scheduleModalIcon, { backgroundColor: isDarkMode ? "#06b6d420" : "#cffafe" }]}>
                    <Feather name={schedule.icon as any} size={20} color="#06b6d4" />
                  </View>
                  <View style={styles.scheduleModalInfo}>
                    <Text style={[styles.scheduleModalDevice, { color: colors.text }]}>{schedule.device}</Text>
                    <Text style={[styles.scheduleModalAction, { color: colors.subtext }]}>{schedule.action}</Text>
                  </View>
                  <View style={styles.scheduleModalTime}>
                    <Feather name="clock" size={14} color="#06b6d4" />
                    <Text style={[styles.scheduleModalTimeText, { color: colors.text }]}>{schedule.time}</Text>
                  </View>
                </View>
              ))}

              <TouchableOpacity 
                style={styles.addScheduleBtn}
                onPress={() => {
                  setShowSchedulesModal(false);
                  Alert.alert("Add Schedule", "Navigate to add schedule screen");
                }}
              >
                <Feather name="plus" size={18} color="#fff" />
                <Text style={styles.addScheduleBtnText}>Add New Schedule</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 120,
  },

  // HEADER
  topHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  greeting: { fontSize: 24, fontWeight: "bold", lineHeight: 30 },
  subHeader: { fontSize: 14, marginTop: 4 },
  iconRow: { flexDirection: "row", alignItems: "center" },
  smallIconBtn: {
    marginLeft: 12,
    position: "relative",
    padding: 6,
    borderRadius: 10,
    backgroundColor: "transparent",
  },
  notifDot: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    backgroundColor: "#ef4444",
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "#fff",
  },

  // CARD
  card: {
    borderRadius: 22,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },

  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  cardIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "600" },
  viewAllBtn: { fontSize: 13, color: "#3b82f6", fontWeight: "600" },

  // DYNAMIC ENERGY SUMMARY CARD
  energySummaryCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 4,
  },
  energySummaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  energySummaryTitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
  },
  energySummaryValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    marginTop: 4,
  },
  usageLevelBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  usageLevelDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  usageLevelText: {
    fontSize: 12,
    fontWeight: "600",
  },
  circleProgressContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 16,
  },
  circleSvg: {
    transform: [{ rotate: "0deg" }],
  },
  circleCenter: {
    position: "absolute",
    alignItems: "center",
  },
  circlePercentage: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
  },
  circleLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  energySummaryStats: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    padding: 14,
  },
  energySummaryStat: {
    flex: 1,
    alignItems: "center",
  },
  energySummaryDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  energyStatValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
    marginTop: 6,
  },
  energyStatLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },

  // QUICK DEVICE CONTROL
  quickDevicesScroll: {
    marginHorizontal: -8,
  },
  quickDeviceCard: {
    width: 110,
    padding: 14,
    borderRadius: 16,
    marginHorizontal: 6,
    borderWidth: 2,
    alignItems: "center",
  },
  quickDeviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  quickDeviceName: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 2,
  },
  quickDeviceRoom: {
    fontSize: 10,
    marginBottom: 8,
  },
  quickDeviceToggle: {
    marginTop: 4,
  },
  toggleIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  toggleText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
  },

  // SMART SUGGESTIONS
  suggestionCard: {
    flexDirection: "row",
    padding: 14,
    borderRadius: 14,
    borderLeftWidth: 4,
    marginBottom: 12,
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  suggestionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  suggestionMessage: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  suggestionAction: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  suggestionActionText: {
    fontSize: 12,
    fontWeight: "600",
  },

  // ENERGY GOAL TRACKER
  goalContent: {
    marginTop: 4,
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  goalLabel: {
    fontSize: 13,
  },
  goalProgress: {
    fontSize: 14,
    fontWeight: "600",
  },
  goalProgressBar: {
    height: 10,
    backgroundColor: "#e5e7eb",
    borderRadius: 5,
    overflow: "hidden",
  },
  goalProgressFill: {
    height: "100%",
    borderRadius: 5,
  },
  goalMessage: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
    gap: 8,
  },
  goalMessageText: {
    fontSize: 12,
    flex: 1,
  },

  // SMART SCHEDULES
  scheduleItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  scheduleIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleDevice: {
    fontSize: 14,
    fontWeight: "500",
  },
  scheduleAction: {
    fontSize: 12,
    marginTop: 2,
  },
  scheduleTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  scheduleTimeText: {
    fontSize: 13,
    fontWeight: "600",
  },

  // WEEKLY TREND
  weeklyCard: {
    padding: 20,
    borderRadius: 22,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  weeklyTitle: { fontSize: 17, fontWeight: "600", marginLeft: 6 },
  chartCenter: { alignItems: "center", marginTop: 10 },

  // ENERGY SOURCES
  sourcesContainer: { marginTop: 8 },
  sourceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sourceLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  sourceText: {
    fontSize: 14,
    marginLeft: 8,
  },
  sourceRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  sourceBarBg: {
    width: 80,
    height: 8,
    backgroundColor: "#e5e7eb",
    borderRadius: 4,
    overflow: "hidden",
  },
  sourceBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  sourcePercent: {
    fontSize: 14,
    fontWeight: "500",
    width: 36,
    textAlign: "right",
    marginLeft: 8,
  },

  // CARBON FOOTPRINT
  carbonCard: {
    borderRadius: 22,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  carbonStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 12,
  },
  carbonCol: {
    alignItems: "center",
  },
  carbonValue: {
    fontSize: 24,
    fontWeight: "600",
    color: "#059669",
  },
  carbonLabel: {
    fontSize: 13,
    marginTop: 4,
  },
  treeBadge: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  treeText: {
    fontSize: 13,
    textAlign: "center",
  },

  // TABS
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  tabButtonActive: {
    backgroundColor: "#10b981",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
  },
  statsContent: {
    marginTop: 4,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  statLabel: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "500",
  },
  savingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  savingsValue: {
    fontSize: 15,
    fontWeight: "500",
    color: "#059669",
  },

  // REFRESH BUTTON
  refreshButton: {
    position: "absolute",
    bottom: 40,
    right: 24,
    width: 60,
    height: 60,
    backgroundColor: "#10b981",
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },

  /* modal styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-start",
    paddingTop: 60,
    paddingRight: 18,
    paddingLeft: 18,
  },
  modalContainer: {
    alignSelf: "flex-end",
    width: 320,
    borderRadius: 14,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalTitle: { fontSize: 16, fontWeight: "700" },
  modalCloseBtn: { padding: 6 },

  notificationCardSmall: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderLeftWidth: 4,
  },

  notifContent: { flex: 1, flexDirection: "row", alignItems: "flex-start" },
  notifIcon: { width: 36, height: 36, borderRadius: 9, justifyContent: "center", alignItems: "center", marginRight: 12 },
  notifText: { flex: 1 },
  notifTitle: { fontSize: 14, marginBottom: 2 },
  notifMessage: { fontSize: 13, marginBottom: 4 },
  notifTime: { fontSize: 11, color: "#9CA3AF" },

  // GOAL MODAL
  goalModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  goalModalContainer: {
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  goalModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  goalModalTitle: { fontSize: 20, fontWeight: "700" },
  goalInputSection: { marginBottom: 16 },
  goalInputLabel: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
  goalInput: {
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  goalModalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 10,
  },
  goalModalBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  goalModalBtnText: { fontSize: 15, fontWeight: "600" },

  // SCHEDULES MODAL
  schedulesModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  schedulesModalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "80%",
  },
  schedulesModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  schedulesModalTitle: { fontSize: 20, fontWeight: "700" },
  scheduleModalItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  scheduleModalIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  scheduleModalInfo: { flex: 1 },
  scheduleModalDevice: { fontSize: 15, fontWeight: "600" },
  scheduleModalAction: { fontSize: 13, marginTop: 2 },
  scheduleModalTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#06b6d420",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  scheduleModalTimeText: { fontSize: 13, fontWeight: "600" },
  addScheduleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#06b6d4",
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
    gap: 8,
  },
  addScheduleBtnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
