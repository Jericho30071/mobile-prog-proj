import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { testApiConnection } from "../services/api";

type Props = { isDarkMode?: boolean; navigation: any };

export default function SettingsScreen({ isDarkMode = false, navigation }: Props) {
  const [settings, setSettings] = useState({
    notifications: true,
    highUsageAlert: true,
    weeklyReport: true,
    autoOptimize: false,
    darkMode: isDarkMode,
    biometric: false,
    dataSync: true,
  });

  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);

  const [profileName, setProfileName] = useState("Jericho Olila");
  const [profileEmail, setProfileEmail] = useState("jericho3007@gmail.com");
  const [tempName, setTempName] = useState("");
  const [tempEmail, setTempEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const raw = await AsyncStorage.getItem("profile");
      if (raw) {
        const p = JSON.parse(raw);
        if (p.name) setProfileName(p.name);
        if (p.email) setProfileEmail(p.email);
      }
    } catch {}
  };

  const openProfileModal = () => {
    setTempName(profileName);
    setTempEmail(profileEmail);
    setProfileModalVisible(true);
  };

  const saveProfile = async () => {
    if (!tempName.trim() || !tempEmail.trim()) {
      Alert.alert("Validation", "Name and email cannot be empty.");
      return;
    }
    try {
      const payload = { name: tempName.trim(), email: tempEmail.trim() };
      await AsyncStorage.setItem("profile", JSON.stringify(payload));
      setProfileName(payload.name);
      setProfileEmail(payload.email);
      setProfileModalVisible(false);
      Alert.alert("Success", "Profile updated successfully.");
    } catch {
      Alert.alert("Error", "Unable to save profile.");
    }
  };

  const openPasswordModal = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordModalVisible(true);
  };

  const changePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Validation", "Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Validation", "New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Validation", "New passwords do not match.");
      return;
    }
    try {
      await AsyncStorage.setItem("userPassword", newPassword);
      setPasswordModalVisible(false);
      Alert.alert("Success", "Password changed successfully.");
    } catch {
      Alert.alert("Error", "Unable to change password.");
    }
  };

  const colors = {
    bg: isDarkMode ? "#0f172a" : "#f8fafc",
    text: isDarkMode ? "#f1f5f9" : "#0f172a",
    subtext: isDarkMode ? "#94a3b8" : "#64748b",
    card: isDarkMode ? "#1e293b" : "#ffffff",
    border: isDarkMode ? "#334155" : "#e2e8f0",
    muted: isDarkMode ? "#334155" : "#f1f5f9",
  };

  const toggleSetting = (key: keyof typeof settings) =>
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Header */}
      <LinearGradient
        colors={isDarkMode ? ["#065f46", "#064e3b"] : ["#10b981", "#059669"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>Customize your experience</Text>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Notifications Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconBg, { backgroundColor: isDarkMode ? "#10b98130" : "#d1fae5" }]}>
              <Feather name="bell" size={16} color="#10b981" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Notifications</Text>
          </View>
          
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#3b82f630" : "#dbeafe" }]}>
                  <Feather name="bell" size={18} color="#3b82f6" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Push Notifications</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Receive app notifications</Text>
                </View>
              </View>
              <Switch
                value={settings.notifications}
                onValueChange={() => toggleSetting("notifications")}
                trackColor={{ false: colors.muted, true: "#86efac" }}
                thumbColor={settings.notifications ? "#10b981" : "#94a3b8"}
              />
            </View>

            <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#f59e0b30" : "#fef3c7" }]}>
                  <Feather name="alert-triangle" size={18} color="#f59e0b" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>High Usage Alerts</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Alert when usage exceeds 80%</Text>
                </View>
              </View>
              <Switch
                value={settings.highUsageAlert}
                onValueChange={() => toggleSetting("highUsageAlert")}
                trackColor={{ false: colors.muted, true: "#86efac" }}
                thumbColor={settings.highUsageAlert ? "#10b981" : "#94a3b8"}
              />
            </View>

            <View style={styles.settingRowLast}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#8b5cf630" : "#ede9fe" }]}>
                  <Feather name="file-text" size={18} color="#8b5cf6" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Weekly Reports</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Get weekly energy reports</Text>
                </View>
              </View>
              <Switch
                value={settings.weeklyReport}
                onValueChange={() => toggleSetting("weeklyReport")}
                trackColor={{ false: colors.muted, true: "#86efac" }}
                thumbColor={settings.weeklyReport ? "#10b981" : "#94a3b8"}
              />
            </View>
          </View>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconBg, { backgroundColor: isDarkMode ? "#8b5cf630" : "#ede9fe" }]}>
              <Feather name="sliders" size={16} color="#8b5cf6" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferences</Text>
          </View>
          
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#10b98130" : "#d1fae5" }]}>
                  <Feather name="zap" size={18} color="#10b981" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Auto Optimize</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Automatically optimize energy</Text>
                </View>
              </View>
              <Switch
                value={settings.autoOptimize}
                onValueChange={() => toggleSetting("autoOptimize")}
                trackColor={{ false: colors.muted, true: "#86efac" }}
                thumbColor={settings.autoOptimize ? "#10b981" : "#94a3b8"}
              />
            </View>

            <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#6366f130" : "#e0e7ff" }]}>
                  <Feather name="moon" size={18} color="#6366f1" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Dark Mode</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Enable dark theme</Text>
                </View>
              </View>
              <Switch
                value={settings.darkMode}
                onValueChange={() => toggleSetting("darkMode")}
                trackColor={{ false: colors.muted, true: "#86efac" }}
                thumbColor={settings.darkMode ? "#10b981" : "#94a3b8"}
              />
            </View>

            <View style={styles.settingRowLast}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#06b6d430" : "#cffafe" }]}>
                  <Feather name="refresh-cw" size={18} color="#06b6d4" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Data Sync</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Sync data across devices</Text>
                </View>
              </View>
              <Switch
                value={settings.dataSync}
                onValueChange={() => toggleSetting("dataSync")}
                trackColor={{ false: colors.muted, true: "#86efac" }}
                thumbColor={settings.dataSync ? "#10b981" : "#94a3b8"}
              />
            </View>
          </View>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconBg, { backgroundColor: isDarkMode ? "#3b82f630" : "#dbeafe" }]}>
              <Feather name="user" size={16} color="#3b82f6" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
          </View>
          
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity style={[styles.actionRow, { borderBottomColor: colors.border }]} onPress={openProfileModal}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#3b82f630" : "#dbeafe" }]}>
                  <Feather name="user" size={18} color="#3b82f6" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Profile Information</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>{profileName}</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color={colors.subtext} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionRow, { borderBottomColor: colors.border }]} onPress={openPasswordModal}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#f59e0b30" : "#fef3c7" }]}>
                  <Feather name="lock" size={18} color="#f59e0b" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Change Password</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Update your password</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color={colors.subtext} />
            </TouchableOpacity>

            <View style={styles.actionRowLast}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#10b98130" : "#d1fae5" }]}>
                  <MaterialCommunityIcons name="fingerprint" size={20} color="#10b981" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Biometric Login</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Use fingerprint or face ID</Text>
                </View>
              </View>
              <Switch
                value={settings.biometric}
                onValueChange={() => toggleSetting("biometric")}
                trackColor={{ false: colors.muted, true: "#86efac" }}
                thumbColor={settings.biometric ? "#10b981" : "#94a3b8"}
              />
            </View>
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconBg, { backgroundColor: isDarkMode ? "#06b6d430" : "#cffafe" }]}>
              <Feather name="help-circle" size={16} color="#06b6d4" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Support</Text>
          </View>
          
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity style={[styles.actionRow, { borderBottomColor: colors.border }]} onPress={() => Alert.alert("Help Center", "Help center coming soon!")}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#06b6d430" : "#cffafe" }]}>
                  <Feather name="help-circle" size={18} color="#06b6d4" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Help Center</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Get help and support</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color={colors.subtext} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionRow, { borderBottomColor: colors.border }]} onPress={() => Alert.alert("Feedback", "Send us your feedback!")}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#8b5cf630" : "#ede9fe" }]}>
                  <Feather name="message-square" size={18} color="#8b5cf6" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Send Feedback</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Help us improve</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color={colors.subtext} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionRow, { borderBottomColor: colors.border }]} onPress={() => setAboutModalVisible(true)}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#10b98130" : "#d1fae5" }]}>
                  <Feather name="info" size={18} color="#10b981" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>About App</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Version 1.0.0</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color={colors.subtext} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionRowLast} 
              onPress={async () => {
                Alert.alert("Testing API", "Check your console for results...");
                const result = await testApiConnection();
                Alert.alert(
                  result.success ? "✓ API Test Passed" : "✗ API Test Failed",
                  result.message
                );
              }}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#f59e0b30" : "#fef3c7" }]}>
                  <Feather name="wifi" size={18} color="#f59e0b" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Test API Connection</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Verify Reqres.in API works</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconBg, { backgroundColor: isDarkMode ? "#ef444430" : "#fee2e2" }]}>
              <Feather name="alert-circle" size={16} color="#ef4444" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Danger Zone</Text>
          </View>
          
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity 
              style={[styles.actionRow, { borderBottomColor: colors.border }]} 
              onPress={() => Alert.alert("Clear Cache", "Are you sure you want to clear the cache?", [{ text: "Cancel" }, { text: "Clear", style: "destructive" }])}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#f59e0b30" : "#fef3c7" }]}>
                  <Feather name="trash-2" size={18} color="#f59e0b" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Clear Cache</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Free up storage space</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color={colors.subtext} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionRowLast} 
              onPress={() => Alert.alert("Delete Account", "This action cannot be undone. Are you sure?", [{ text: "Cancel" }, { text: "Delete", style: "destructive" }])}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: isDarkMode ? "#ef444430" : "#fee2e2" }]}>
                  <Feather name="user-x" size={18} color="#ef4444" />
                </View>
                <View style={styles.settingText}>
                  <Text style={[styles.settingTitle, { color: "#ef4444" }]}>Delete Account</Text>
                  <Text style={[styles.settingSubtitle, { color: colors.subtext }]}>Permanently delete your account</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.versionText, { color: colors.subtext }]}>
          SmartEnergySaver v1.0.0{"\n"}Made with 💚 for a greener future
        </Text>
      </ScrollView>

      {/* Profile Modal */}
      <Modal visible={profileModalVisible} transparent animationType="fade" onRequestClose={() => setProfileModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                <Feather name="x" size={24} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Full Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.text }]}
              value={tempName}
              onChangeText={setTempName}
              placeholder="Enter your name"
              placeholderTextColor={colors.subtext}
            />

            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Email Address</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.text }]}
              value={tempEmail}
              onChangeText={setTempEmail}
              placeholder="Enter your email"
              placeholderTextColor={colors.subtext}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setProfileModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={saveProfile}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Password Modal */}
      <Modal visible={passwordModalVisible} transparent animationType="fade" onRequestClose={() => setPasswordModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Change Password</Text>
              <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
                <Feather name="x" size={24} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Current Password</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.text }]}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Enter current password"
              placeholderTextColor={colors.subtext}
              secureTextEntry
            />

            <Text style={[styles.inputLabel, { color: colors.subtext }]}>New Password</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.text }]}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Enter new password (min 6 chars)"
              placeholderTextColor={colors.subtext}
              secureTextEntry
            />

            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Confirm New Password</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.text }]}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm new password"
              placeholderTextColor={colors.subtext}
              secureTextEntry
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setPasswordModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={changePassword}>
                <Text style={styles.saveBtnText}>Update Password</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* About Modal */}
      <Modal visible={aboutModalVisible} transparent animationType="fade" onRequestClose={() => setAboutModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>About SmartEnergySaver</Text>
              <TouchableOpacity onPress={() => setAboutModalVisible(false)}>
                <Feather name="x" size={24} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <View style={styles.aboutContent}>
              <View style={styles.appIconContainer}>
                <Ionicons name="flash" size={48} color="#10b981" />
              </View>
              <Text style={[styles.appName, { color: colors.text }]}>SmartEnergySaver</Text>
              <Text style={[styles.appVersion, { color: colors.subtext }]}>Version 1.0.0</Text>
              
              <View style={styles.aboutDivider} />
              
              <Text style={[styles.aboutDescription, { color: colors.text }]}>
                SmartEnergySaver helps you monitor and optimize your energy consumption. Track usage, get insights, and save money while reducing your carbon footprint.
              </Text>

              <View style={styles.aboutSection}>
                <Text style={[styles.aboutSectionTitle, { color: colors.text }]}>Features</Text>
                <View style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                  <Text style={[styles.featureText, { color: colors.subtext }]}>Real-time energy monitoring</Text>
                </View>
                <View style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                  <Text style={[styles.featureText, { color: colors.subtext }]}>Smart device control</Text>
                </View>
                <View style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                  <Text style={[styles.featureText, { color: colors.subtext }]}>Energy saving tips</Text>
                </View>
                <View style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                  <Text style={[styles.featureText, { color: colors.subtext }]}>Carbon footprint tracking</Text>
                </View>
              </View>

              <View style={styles.aboutDivider} />

              <Text style={[styles.copyright, { color: colors.subtext }]}>
                © 2024 SmartEnergySaver{"\n"}All rights reserved.
              </Text>
            </View>

            <TouchableOpacity style={styles.closeAboutBtn} onPress={() => setAboutModalVisible(false)}>
              <Text style={styles.closeAboutBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  
  // Header
  header: { 
    flexDirection: "row", 
    alignItems: "center", 
    paddingHorizontal: 18, 
    paddingTop: 50, 
    paddingBottom: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerContent: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: "700", 
    color: "#fff",
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    marginTop: 2,
  },
  
  scrollContent: { 
    paddingHorizontal: 18, 
    paddingTop: 20, 
    paddingBottom: 40,
  },
  
  // Sections
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  sectionIconBg: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { 
    fontSize: 14, 
    fontWeight: "600", 
    textTransform: "uppercase", 
    letterSpacing: 0.5,
  },
  
  // Cards
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  
  // Setting Rows
  settingRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    padding: 14,
    borderBottomWidth: 1,
  },
  settingRowLast: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    padding: 14,
  },
  settingLeft: { 
    flexDirection: "row", 
    alignItems: "center", 
    flex: 1,
  },
  settingIcon: { 
    width: 40, 
    height: 40, 
    borderRadius: 10, 
    justifyContent: "center", 
    alignItems: "center", 
    marginRight: 12,
  },
  settingText: { flex: 1 },
  settingTitle: { 
    fontSize: 15, 
    fontWeight: "500", 
    marginBottom: 2,
  },
  settingSubtitle: { fontSize: 12 },
  
  // Action Rows
  actionRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    padding: 14,
    borderBottomWidth: 1,
  },
  actionRowLast: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    padding: 14,
  },
  
  // Version
  versionText: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
    marginBottom: 30,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#e5e7eb",
  },
  cancelBtnText: {
    color: "#374151",
    fontWeight: "600",
  },
  saveBtn: {
    backgroundColor: "#10b981",
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "600",
  },

  // About modal
  aboutContent: {
    alignItems: "center",
  },
  appIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: "#d1fae5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  appName: {
    fontSize: 22,
    fontWeight: "700",
  },
  appVersion: {
    fontSize: 14,
    marginTop: 4,
  },
  aboutDivider: {
    width: "100%",
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 16,
  },
  aboutDescription: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  aboutSection: {
    width: "100%",
    marginTop: 16,
  },
  aboutSectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 10,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  featureText: {
    fontSize: 14,
  },
  copyright: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  closeAboutBtn: {
    backgroundColor: "#10b981",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  closeAboutBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});
