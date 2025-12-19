import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { AUTH_COLORS, authShared } from "../styles/authStyles";
import { useAuth } from "../navigation/AuthContext";
import { login, testApiConnectivity } from "../services/authService";

type Props = { navigation: any };

export default function LoginScreen({ navigation }: Props) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  const clearErrors = () => setErrors({});

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (errors.email || errors.general) {
      setErrors(prev => ({ ...prev, email: undefined, general: undefined }));
    }
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (errors.password || errors.general) {
      setErrors(prev => ({ ...prev, password: undefined, general: undefined }));
    }
  };

  const handleLogin = async () => {
    clearErrors();
    
    // Client-side validation
    const newErrors: typeof errors = {};
    
    if (!email.trim()) {
      newErrors.email = "Email is required";
    }
    if (!password.trim()) {
      newErrors.password = "Password is required";
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    
    try {
      const result = await login(email, password);
      
      if (result.success && result.authToken) {
        signIn(result.authToken);
      } else {
        // Determine which field the error relates to
        if (result.error?.toLowerCase().includes("email")) {
          setErrors({ email: result.error });
        } else if (result.error?.toLowerCase().includes("password")) {
          setErrors({ password: result.error });
        } else {
          setErrors({ general: result.error || "Login failed" });
        }
      }
    } catch (error) {
      setErrors({ general: "An unexpected error occurred. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const hasErrors = errors.email || errors.password || errors.general;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <LinearGradient
            colors={[AUTH_COLORS.primaryStart, AUTH_COLORS.primaryEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            <View style={styles.logoContainer}>
              <Ionicons name="flash" size={40} color="#fff" />
            </View>
            <Text style={styles.title}>SmartEnergySaver</Text>
            <Text style={styles.subtitle}>Sign in to manage your energy</Text>
          </LinearGradient>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.welcomeText}>Welcome back!</Text>
            <Text style={styles.instructionText}>Enter your credentials to continue</Text>

            {/* General Error */}
            {errors.general && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color="#dc2626" />
                <Text style={styles.errorBannerText}>{errors.general}</Text>
              </View>
            )}

            {/* Email/ID Number Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email or ID Number</Text>
              <View style={[styles.inputRow, errors.email && styles.inputError]}>
                <Ionicons name="person-outline" size={20} color={errors.email ? "#dc2626" : AUTH_COLORS.subtext} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email or ID number"
                  placeholderTextColor={AUTH_COLORS.subtext}
                  value={email}
                  onChangeText={handleEmailChange}
                  keyboardType="default"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
              {errors.email && (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle-outline" size={14} color="#dc2626" />
                  <Text style={styles.errorText}>{errors.email}</Text>
                </View>
              )}
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={[styles.inputRow, errors.password && styles.inputError]}>
                <Ionicons name="lock-closed-outline" size={20} color={errors.password ? "#dc2626" : AUTH_COLORS.subtext} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor={AUTH_COLORS.subtext}
                  value={password}
                  onChangeText={handlePasswordChange}
                  secureTextEntry={secure}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setSecure(s => !s)} style={styles.eyeBtn} disabled={loading}>
                  <Ionicons name={secure ? "eye-off-outline" : "eye-outline"} size={20} color={AUTH_COLORS.subtext} />
                </TouchableOpacity>
              </View>
              {errors.password && (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle-outline" size={14} color="#dc2626" />
                  <Text style={styles.errorText}>{errors.password}</Text>
                </View>
              )}
            </View>

            {/* Forgot Password */}
            <TouchableOpacity style={styles.forgotRow} onPress={() => navigation.navigate("Forgot")} disabled={loading}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            {/* Sign In Button */}
            <TouchableOpacity
              style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
              onPress={handleLogin}
              activeOpacity={0.9}
              disabled={loading}
            >
              <LinearGradient 
                colors={loading ? ["#9ca3af", "#9ca3af"] : [AUTH_COLORS.primaryStart, AUTH_COLORS.primaryEnd]} 
                style={styles.primaryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Text style={styles.primaryText}>Sign In</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>or</Text>
              <View style={styles.orLine} />
            </View>

            {/* Create Account */}
            <TouchableOpacity 
              style={styles.secondaryBtn} 
              onPress={() => navigation.navigate("Signup")}
              disabled={loading}
            >
              <Ionicons name="person-add-outline" size={18} color={AUTH_COLORS.primaryEnd} style={{ marginRight: 8 }} />
              <Text style={styles.secondaryText}>Create an account</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>By continuing you agree to our Terms & Privacy.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const { width } = Dimensions.get("window");
const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: AUTH_COLORS.bg },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
  },
  
  // Header
  headerGradient: {
    width: "100%",
    borderRadius: 20,
    paddingVertical: 30,
    paddingHorizontal: 20,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  logoContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: { 
    color: "#fff", 
    fontSize: 24, 
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  subtitle: { 
    color: "rgba(255,255,255,0.9)", 
    marginTop: 8, 
    fontSize: 14,
    fontWeight: "500",
  },

  // Card
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: AUTH_COLORS.card,
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: "700",
    color: AUTH_COLORS.text,
    marginBottom: 4,
  },
  instructionText: {
    fontSize: 14,
    color: AUTH_COLORS.subtext,
    marginBottom: 24,
  },

  // Error Banner
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef2f2",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  errorBannerText: {
    color: "#dc2626",
    fontSize: 13,
    marginLeft: 8,
    flex: 1,
  },

  // Input Group
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: AUTH_COLORS.text,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 54,
    backgroundColor: AUTH_COLORS.inputBg,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: "transparent",
  },
  inputError: {
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },
  input: {
    marginLeft: 12,
    flex: 1,
    height: "100%",
    color: AUTH_COLORS.text,
    fontSize: 15,
  },
  eyeBtn: { 
    marginLeft: 8, 
    padding: 8,
  },

  // Error Row
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    paddingHorizontal: 4,
  },
  errorText: {
    color: "#dc2626",
    fontSize: 12,
    marginLeft: 4,
  },

  // Forgot Password
  forgotRow: { 
    alignItems: "flex-end", 
    marginBottom: 20,
  },
  forgotText: { 
    color: AUTH_COLORS.primaryEnd, 
    fontSize: 13,
    fontWeight: "600",
  },

  // Primary Button
  primaryBtn: { 
    borderRadius: 14, 
    overflow: "hidden",
    shadowColor: AUTH_COLORS.primaryEnd,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryGradient: { 
    paddingVertical: 16, 
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  primaryText: { 
    color: "#fff", 
    fontWeight: "700", 
    fontSize: 16,
  },

  // Divider
  orRow: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginVertical: 20,
  },
  orLine: { 
    flex: 1, 
    height: 1, 
    backgroundColor: "#e5e7eb",
  },
  orText: { 
    marginHorizontal: 16, 
    color: AUTH_COLORS.subtext,
    fontSize: 13,
    fontWeight: "500",
  },

  // Secondary Button
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    paddingVertical: 14,
    backgroundColor: "#fff",
  },
  secondaryText: { 
    color: AUTH_COLORS.primaryEnd, 
    fontWeight: "600",
    fontSize: 15,
  },

  // Footer
  footer: { 
    marginTop: 24, 
    alignItems: "center",
    paddingHorizontal: 20,
  },
  footerText: { 
    color: AUTH_COLORS.subtext, 
    fontSize: 12, 
    textAlign: "center",
    lineHeight: 18,
  },
});
