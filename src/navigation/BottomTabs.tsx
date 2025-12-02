import React from "react";
import { View, StyleSheet, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "../screens/HomeScreen";
import DevicesScreen from "../screens/DevicesScreen";
import ProfileScreen from "../screens/ProfileScreen";
import TipsScreen from "../screens/TipsScreen";
import { Ionicons } from "@expo/vector-icons";

const Tab = createBottomTabNavigator();

export default function BottomTabs({
  isDarkMode,
  setIsDarkMode,
}: {
  isDarkMode: boolean;
  setIsDarkMode: (v: boolean) => void;
}) {
  const HomeWrapper = () => <HomeScreen isDarkMode={isDarkMode} />;
  const DevicesWrapper = () => <DevicesScreen isDarkMode={isDarkMode} />;
  const TipsWrapper = () => <TipsScreen isDarkMode={isDarkMode} />;
  const ProfileWrapper = () => (
    <ProfileScreen isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
  );

  const activeColor = "#10b981";
  const inactiveColor = isDarkMode ? "#64748b" : "#94a3b8";

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: -2,
          marginBottom: Platform.OS === "ios" ? 0 : 6,
        },
        tabBarStyle: {
          backgroundColor: isDarkMode ? "#0f172a" : "#ffffff",
          borderTopWidth: 0,
          height: Platform.OS === "ios" ? 85 : 65,
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 28 : 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: isDarkMode ? 0.3 : 0.08,
          shadowRadius: 12,
          elevation: 20,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeWrapper}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
              <Ionicons 
                name={focused ? "home" : "home-outline"} 
                size={22} 
                color={color} 
              />
            </View>
          ),
          tabBarLabel: "Home",
        }}
      />

      <Tab.Screen
        name="Devices"
        component={DevicesWrapper}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
              <Ionicons 
                name={focused ? "flash" : "flash-outline"} 
                size={22} 
                color={color} 
              />
            </View>
          ),
          tabBarLabel: "Devices",
        }}
      />

      <Tab.Screen
        name="Tips"
        component={TipsWrapper}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
              <Ionicons 
                name={focused ? "bulb" : "bulb-outline"} 
                size={22} 
                color={color} 
              />
            </View>
          ),
          tabBarLabel: "Tips",
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileWrapper}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
              <Ionicons 
                name={focused ? "person" : "person-outline"} 
                size={22} 
                color={color} 
              />
            </View>
          ),
          tabBarLabel: "Profile",
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 28,
    borderRadius: 14,
  },
  iconContainerActive: {
    backgroundColor: "#10b98120",
  },
});
