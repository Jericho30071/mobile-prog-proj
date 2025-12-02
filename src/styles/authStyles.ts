export const AUTH_COLORS = {
  primaryStart: "#06b6d4",
  primaryEnd: "#10b981",
  bg: "#f7fafc",
  card: "#ffffff",
  text: "#0f172a",
  subtext: "#6b7280",
  accent: "#10b981",
  inputBg: "#f3f4f6",
  shadow: "rgba(2,6,23,0.06)",
};

export const authShared = {
  containerPadding: 20,
  inputHeight: 52,
  borderRadius: 14,
};

// Plain React Native friendly "theme" object (no MUI)
export const theme = {
  colors: {
    primaryStart: AUTH_COLORS.primaryStart,
    primaryEnd: AUTH_COLORS.primaryEnd,
    background: AUTH_COLORS.bg,
    card: AUTH_COLORS.card,
    text: AUTH_COLORS.text,
    subtext: AUTH_COLORS.subtext,
  },
  typography: {
    fontFamily: "System",
  },
  shape: {
    borderRadius: authShared.borderRadius,
  },
};

export default { AUTH_COLORS, authShared, theme };