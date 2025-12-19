import React, { useEffect, useState } from "react";
import { StatusBar, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  NavigationContainer,
  CommonActions,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AuthStack from "./src/navigation/AuthStack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthContext } from "./src/navigation/AuthContext";
import SettingsScreen from "./src/screens/SettingsScreen";
import BottomTabs from "./src/navigation/BottomTabs";
import { navigationRef } from "./src/navigation/navigationRef";
import { AuthToken, User, logout as authLogout } from "./src/services/authService";

const RootStack = createNativeStackNavigator();
const MainStackNav = createNativeStackNavigator();

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<AuthToken | null>(null);
  const [ready, setReady] = useState(false);

  // Local main stack so we can pass theme props into BottomTabs
  const MainStackLocal = () => (
    <MainStackNav.Navigator screenOptions={{ headerShown: false }}>
      <MainStackNav.Screen name="Tabs">
        {() => (
          <BottomTabs
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
          />
        )}
      </MainStackNav.Screen>
      {/* keep Settings in the stack so it pushes above tabs */}
      <MainStackNav.Screen name="Settings">
        {(props) => <SettingsScreen {...props} isDarkMode={isDarkMode} />}
      </MainStackNav.Screen>
    </MainStackNav.Navigator>
  );

  // Load theme only; ALWAYS start on Login (no persisted auth)
  useEffect(() => {
    (async () => {
      try {
        const savedMode = await AsyncStorage.getItem("darkMode");
        if (savedMode !== null) setIsDarkMode(savedMode === "true");
        // Force login-first on every launch
        setIsLoggedIn(false);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // Persist theme changes
  useEffect(() => {
    AsyncStorage.setItem("darkMode", isDarkMode.toString());
  }, [isDarkMode]);

  // Reset root navigator to the correct branch when ready or auth changes
  useEffect(() => {
    if (!ready) return;
    
    const resetNavigation = () => {
      if (navigationRef.isReady()) {
        navigationRef.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: isLoggedIn ? "MainApp" : "Auth" }],
          })
        );
      } else {
        // If navigation is not ready yet, try again after a short delay
        setTimeout(resetNavigation, 100);
      }
    };
    
    resetNavigation();
  }, [ready, isLoggedIn]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.container}>
      <AuthContext.Provider
        value={{
          isLoggedIn,
          user,
          authToken,
          signIn: (token: AuthToken) => {
            console.log("=== AUTH TOKEN GENERATED ===");
            console.log("Token:", token.token);
            console.log("User ID:", token.user.id);
            console.log("User Name:", token.user.name);
            console.log("User Email:", token.user.email);
            console.log("Expires At:", new Date(token.expiresAt).toLocaleString());
            console.log("Full Token Object:", JSON.stringify(token, null, 2));
            console.log("============================");
            setAuthToken(token);
            setUser(token.user);
            setIsLoggedIn(true);
          },
          signOut: async () => {
            await authLogout();
            setAuthToken(null);
            setUser(null);
            setIsLoggedIn(false);
          },
        }}
      >
        <NavigationContainer ref={navigationRef}>
          <SafeAreaView
            style={[
              styles.container,
              { backgroundColor: isDarkMode ? "#111827" : "#f9fafb" },
            ]}
          >
            <StatusBar
              barStyle={isDarkMode ? "light-content" : "dark-content"}
              backgroundColor={isDarkMode ? "#111827" : "#f9fafb"}
            />

            <RootStack.Navigator
              screenOptions={{ headerShown: false }}
              initialRouteName="Auth"
            >
              {/* Auth stack (Login / Register / Forgot) */}
              <RootStack.Screen name="Auth">
                {() => <AuthStack />}
              </RootStack.Screen>

              {/* Main app stack (Home, Settings, etc.) */}
              <RootStack.Screen name="MainApp">
                {() => <MainStackLocal />}
              </RootStack.Screen>
            </RootStack.Navigator>
          </SafeAreaView>
        </NavigationContainer>
      </AuthContext.Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
