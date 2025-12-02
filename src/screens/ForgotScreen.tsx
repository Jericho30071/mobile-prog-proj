import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AUTH_COLORS, authShared } from "../styles/authStyles";

type Props = { navigation: any };

export default function ForgotScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={AUTH_COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.title}>Reset your password</Text>
        <Text style={styles.info}>
          Enter your email on the previous screen to receive reset instructions.
        </Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.primaryText}>Back to Sign In</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AUTH_COLORS.bg },
  container: {
    flex: 1,
    padding: authShared.containerPadding,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: { position: "absolute", left: 18, top: 18 },
  title: { fontSize: 20, fontWeight: "700", color: AUTH_COLORS.text, marginBottom: 8 },
  info: { color: AUTH_COLORS.subtext, textAlign: "center", marginBottom: 24, paddingHorizontal: 12 },
  primaryBtn: {
    backgroundColor: AUTH_COLORS.primaryEnd,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: authShared.borderRadius,
    elevation: 3,
  },
  primaryText: { color: "#fff", fontWeight: "700" },
});