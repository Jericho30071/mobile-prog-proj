import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
  currency: "PHP" | "USD";
  setCurrency: (currency: "PHP" | "USD") => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDarkMode: false,
  toggleTheme: () => {},
  currency: "PHP",
  setCurrency: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currency, setCurrencyState] = useState<"PHP" | "USD">("PHP");

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const storedDarkMode = await AsyncStorage.getItem("darkMode");
      const storedCurrency = await AsyncStorage.getItem("currency");

      if (storedDarkMode !== null) {
        setIsDarkMode(storedDarkMode === "true");
      }

      if (storedCurrency !== null) {
        setCurrencyState(storedCurrency as "PHP" | "USD");
      }
    } catch (error) {
      console.log("Error loading preferences:", error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newValue = !isDarkMode;
      setIsDarkMode(newValue);
      await AsyncStorage.setItem("darkMode", String(newValue));
    } catch (error) {
      console.log("Error saving theme:", error);
    }
  };

  const setCurrency = async (newCurrency: "PHP" | "USD") => {
    try {
      setCurrencyState(newCurrency);
      await AsyncStorage.setItem("currency", newCurrency);
    } catch (error) {
      console.log("Error saving currency:", error);
    }
  };

  return (
    <ThemeContext.Provider
      value={{ isDarkMode, toggleTheme, currency, setCurrency }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
