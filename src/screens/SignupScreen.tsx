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
  Linking,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { AUTH_COLORS } from "../styles/authStyles";
import { useAuth } from "../navigation/AuthContext";
import { signup } from "../services/authService";

type Props = { navigation: any };

const TERMS_URL = "https://example.com/terms";

export default function SignupScreen({ navigation }: Props) {
  const { signIn } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [secureConfirm, setSecureConfirm] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
    general?: string;
  }>({});

  const clearFieldError = (field: string) => {
    setErrors(prev => ({ ...prev, [field]: undefined, general: undefined }));
  };

  const handleSignup = async () => {
    // Clear previous errors
    setErrors({});
    
    // Client-side validation
    const newErrors: typeof errors = {};
    
    if (!name.trim()) {
      newErrors.name = "Full name is required";
    } else if (name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    
    if (!agreed) {
      newErrors.terms = "You must agree to the Terms & Privacy";
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    
    try {
      const result = await signup(name, email, password);
      
      if (result.success && result.authToken) {
        signIn(result.authToken);
      } else {
        // Determine which field the error relates to
        if (result.error?.toLowerCase().includes("name")) {
          setErrors({ name: result.error });
        } else if (result.error?.toLowerCase().includes("email")) {
          setErrors({ email: result.error });
        } else if (result.error?.toLowerCase().includes("password")) {
          setErrors({ password: result.error });
        } else {
          setErrors({ general: result.error || "Signup failed" });
        }
      }
    } catch (error) {
      setErrors({ general: "An unexpected error occurred. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const openTerms = async () => {
    try {
      const supported = await Linking.canOpenURL(TERMS_URL);
      if (supported) {
        await Linking.openURL(TERMS_URL);
      }
    } catch (e) {
      // Silently fail
    }
  };

  const isFormValid = name.trim() && email.trim() && password.trim() && confirmPassword.trim() && agreed;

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
              <Ionicons name="person-add" size={36} color="#fff" />
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join SmartEnergySaver today</Text>
          </LinearGradient>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.welcomeText}>Get Started</Text>
            <Text style={styles.instructionText}>Fill in your details to create an account</Text>

            {/* General Error */}
            {errors.general && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color="#dc2626" />
                <Text style={styles.errorBannerText}>{errors.general}</Text>
              </View>
            )}

            {/* Full Name Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={[styles.inputRow, errors.name && styles.inputError]}>
                <Ionicons name="person-outline" size={20} color={errors.name ? "#dc2626" : AUTH_COLORS.subtext} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor={AUTH_COLORS.subtext}
                  value={name}
                  onChangeText={(text) => { setName(text); clearFieldError("name"); }}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>
              {errors.name && (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle-outline" size={14} color="#dc2626" />
                  <Text style={styles.errorText}>{errors.name}</Text>
                </View>
              )}
            </View>

            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={[styles.inputRow, errors.email && styles.inputError]}>
                <Ionicons name="mail-outline" size={20} color={errors.email ? "#dc2626" : AUTH_COLORS.subtext} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor={AUTH_COLORS.subtext}
                  value={email}
                  onChangeText={(text) => { setEmail(text); clearFieldError("email"); }}
                  keyboardType="email-address"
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
                  placeholder="Create a password (min 6 chars)"
                  placeholderTextColor={AUTH_COLORS.subtext}
                  value={password}
                  onChangeText={(text) => { setPassword(text); clearFieldError("password"); }}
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

            {/* Confirm Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirm Password</Text>
              <View style={[styles.inputRow, errors.confirmPassword && styles.inputError]}>
                <Ionicons name="shield-checkmark-outline" size={20} color={errors.confirmPassword ? "#dc2626" : AUTH_COLORS.subtext} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  placeholderTextColor={AUTH_COLORS.subtext}
                  value={confirmPassword}
                  onChangeText={(text) => { setConfirmPassword(text); clearFieldError("confirmPassword"); }}
                  secureTextEntry={secureConfirm}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setSecureConfirm(s => !s)} style={styles.eyeBtn} disabled={loading}>
                  <Ionicons name={secureConfirm ? "eye-off-outline" : "eye-outline"} size={20} color={AUTH_COLORS.subtext} />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle-outline" size={14} color="#dc2626" />
                  <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                </View>
              )}
            </View>

            {/* Terms Checkbox */}
            <TouchableOpacity 
              style={[styles.termsRow, errors.terms && styles.termsRowError]} 
              onPress={() => { setAgreed(s => !s); clearFieldError("terms"); }}
              disabled={loading}
              activeOpacity={0.7}
            >
              <View style={[styles.checkBox, agreed && styles.checkBoxChecked]}>
                {agreed && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <Text style={styles.termsText}>
                I agree to the{" "}
                <Text style={styles.linkText} onPress={openTerms}>Terms & Privacy Policy</Text>
              </Text>
            </TouchableOpacity>
            {errors.terms && (
              <View style={[styles.errorRow, { marginTop: 4, marginBottom: 8 }]}>
                <Ionicons name="alert-circle-outline" size={14} color="#dc2626" />
                <Text style={styles.errorText}>{errors.terms}</Text>
              </View>
            )}

            {/* Create Account Button */}
            <TouchableOpacity
              style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
              onPress={handleSignup}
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
                    <Text style={styles.primaryText}>Create Account</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Sign In Link */}
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Already have an account?</Text>
              <TouchableOpacity onPress={() => navigation.navigate("Login")} disabled={loading}>
                <Text style={styles.switchLink}>Sign in</Text>
              </TouchableOpacity>
            </View>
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
    paddingTop: 30,
    paddingBottom: 30,
  },
  
  // Header
  headerGradient: {
    width: "100%",
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  title: { 
    color: "#fff", 
    fontSize: 22, 
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  subtitle: { 
    color: "rgba(255,255,255,0.9)", 
    marginTop: 6, 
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
    fontSize: 20,
    fontWeight: "700",
    color: AUTH_COLORS.text,
    marginBottom: 4,
  },
  instructionText: {
    fontSize: 14,
    color: AUTH_COLORS.subtext,
    marginBottom: 20,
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
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: AUTH_COLORS.text,
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    backgroundColor: AUTH_COLORS.inputBg,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: "transparent",
  },
  inputError: {
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },
  input: {
    marginLeft: 10,
    flex: 1,
    height: "100%",
    color: AUTH_COLORS.text,
    fontSize: 15,
  },
  eyeBtn: { 
    marginLeft: 8, 
    padding: 6,
  },

  // Error Row
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    paddingHorizontal: 4,
  },
  errorText: {
    color: "#dc2626",
    fontSize: 12,
    marginLeft: 4,
  },

  // Terms
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  termsRowError: {
    backgroundColor: "#fef2f2",
    borderRadius: 10,
    marginHorizontal: -4,
    paddingHorizontal: 8,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  checkBoxChecked: {
    backgroundColor: AUTH_COLORS.primaryEnd,
    borderColor: AUTH_COLORS.primaryEnd,
  },
  termsText: {
    flex: 1,
    color: AUTH_COLORS.subtext,
    fontSize: 13,
    lineHeight: 18,
  },
  linkText: {
    color: AUTH_COLORS.primaryEnd,
    fontWeight: "600",
  },

  // Primary Button
  primaryBtn: { 
    borderRadius: 14, 
    overflow: "hidden",
    marginTop: 8,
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

  // Switch Row
  switchRow: { 
    marginTop: 20, 
    flexDirection: "row", 
    justifyContent: "center", 
    alignItems: "center",
  },
  switchText: { 
    color: AUTH_COLORS.subtext,
    fontSize: 14,
  },
  switchLink: { 
    color: AUTH_COLORS.primaryEnd, 
    fontWeight: "700", 
    marginLeft: 6,
    fontSize: 14,
  },
});