import AsyncStorage from "@react-native-async-storage/async-storage";

// ============================================
// USER INTERFACE
// Defines the structure of a user object
// ============================================
export interface User {
  id: string;      // Unique user identifier
  name: string;    // User's display name
  email: string;   // User's email address
}

// ============================================
// AUTH TOKEN INTERFACE
// The authentication token returned after login/signup
// This token is used to maintain user session
// ============================================
export interface AuthToken {
  token: string;      // JWT-like session token (64 random characters)
  user: User;         // The authenticated user's data
  expiresAt: number;  // Token expiration timestamp (Unix ms)
}

// ============================================
// STORAGE KEYS
// Keys used to store auth data in AsyncStorage
// ============================================
const AUTH_TOKEN_KEY = "auth_token";  // Key for storing the AuthToken object
const USER_DATA_KEY = "user_data";    // Key for storing User data separately

// Generate a unique token (in production, this would come from your backend)
const generateToken = (): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 64; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};

// Generate a unique user ID
const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Validate email format
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate password (minimum 6 characters)
export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

// Login function - validates credentials and returns auth token
export const login = async (
  email: string,
  password: string
): Promise<{ success: boolean; error?: string; authToken?: AuthToken }> => {
  // Trim inputs
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedPassword = password.trim();

  // Validate email
  if (!trimmedEmail) {
    return { success: false, error: "Email is required" };
  }
  if (!validateEmail(trimmedEmail)) {
    return { success: false, error: "Please enter a valid email address" };
  }

  // Validate password
  if (!trimmedPassword) {
    return { success: false, error: "Password is required" };
  }
  if (!validatePassword(trimmedPassword)) {
    return { success: false, error: "Password must be at least 6 characters" };
  }

  // In a real app, you would call your backend API here
  // For demo purposes, we'll simulate a successful login

  // Check if user exists in storage (for demo - registered users)
  const storedUsers = await AsyncStorage.getItem("registered_users");
  let users: Array<{ email: string; password: string; name: string }> = [];
  
  if (storedUsers) {
    users = JSON.parse(storedUsers);
  }

  // Find user or allow any valid email/password for demo
  let userName = "User";
  const existingUser = users.find(u => u.email === trimmedEmail);
  
  if (existingUser) {
    // Check password for registered users
    if (existingUser.password !== trimmedPassword) {
      return { success: false, error: "Invalid email or password" };
    }
    userName = existingUser.name;
  } else {
    // For demo: extract name from email
    userName = trimmedEmail.split("@")[0].replace(/[._]/g, " ");
    userName = userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  // ============================================
  // GENERATE AUTH TOKEN (LOGIN)
  // Create user object and authentication token
  // ============================================
  const user: User = {
    id: generateUserId(),      // Generate unique user ID
    name: userName,            // User's name from registration or email
    email: trimmedEmail,       // Validated email address
  };

  // Create the AuthToken object that will be used for session management
  const authToken: AuthToken = {
    token: generateToken(),                           // 64-char random token
    user,                                             // Attach user data to token
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // Expires in 7 days
  };

  // ============================================
  // PERSIST AUTH TOKEN TO STORAGE
  // Save token and user data to AsyncStorage
  // ============================================
  await AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(authToken));  // Store full token
  await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));        // Store user separately

  // Also update profile for ProfileScreen
  await AsyncStorage.setItem("profile", JSON.stringify({ name: user.name, email: user.email }));

  return { success: true, authToken };
};

// Signup function
export const signup = async (
  name: string,
  email: string,
  password: string
): Promise<{ success: boolean; error?: string; authToken?: AuthToken }> => {
  // Trim inputs
  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedPassword = password.trim();

  // Validate name
  if (!trimmedName) {
    return { success: false, error: "Full name is required" };
  }
  if (trimmedName.length < 2) {
    return { success: false, error: "Name must be at least 2 characters" };
  }

  // Validate email
  if (!trimmedEmail) {
    return { success: false, error: "Email is required" };
  }
  if (!validateEmail(trimmedEmail)) {
    return { success: false, error: "Please enter a valid email address" };
  }

  // Validate password
  if (!trimmedPassword) {
    return { success: false, error: "Password is required" };
  }
  if (!validatePassword(trimmedPassword)) {
    return { success: false, error: "Password must be at least 6 characters" };
  }

  // Check if user already exists
  const storedUsers = await AsyncStorage.getItem("registered_users");
  let users: Array<{ email: string; password: string; name: string }> = [];
  
  if (storedUsers) {
    users = JSON.parse(storedUsers);
    if (users.find(u => u.email === trimmedEmail)) {
      return { success: false, error: "An account with this email already exists" };
    }
  }

  // Register new user
  users.push({ email: trimmedEmail, password: trimmedPassword, name: trimmedName });
  await AsyncStorage.setItem("registered_users", JSON.stringify(users));

  // ============================================
  // GENERATE AUTH TOKEN (SIGNUP)
  // Create user object and authentication token for new user
  // ============================================
  const user: User = {
    id: generateUserId(),      // Generate unique user ID
    name: trimmedName,         // User's full name from signup form
    email: trimmedEmail,       // Validated email address
  };

  // Create the AuthToken object that will be used for session management
  const authToken: AuthToken = {
    token: generateToken(),                           // 64-char random token
    user,                                             // Attach user data to token
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // Expires in 7 days
  };

  // ============================================
  // PERSIST AUTH TOKEN TO STORAGE
  // Save token and user data to AsyncStorage
  // ============================================
  await AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(authToken));  // Store full token
  await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));        // Store user separately

  // Also update profile for ProfileScreen
  await AsyncStorage.setItem("profile", JSON.stringify({ name: user.name, email: user.email }));

  return { success: true, authToken };
};

// ============================================
// GET CURRENT AUTH TOKEN
// Retrieves the stored auth token from AsyncStorage
// Returns null if no token exists or if token is expired
// ============================================
export const getAuthToken = async (): Promise<AuthToken | null> => {
  try {
    // Retrieve token string from AsyncStorage
    const tokenStr = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (!tokenStr) return null;  // No token found

    // Parse the stored JSON string back to AuthToken object
    const authToken: AuthToken = JSON.parse(tokenStr);
    
    // Check if token is expired by comparing expiresAt with current time
    if (authToken.expiresAt < Date.now()) {
      await logout();  // Clear expired token
      return null;     // Return null to indicate no valid session
    }

    return authToken;  // Return valid token
  } catch {
    return null;  // Return null on any error
  }
};

// Get current user
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const userStr = await AsyncStorage.getItem(USER_DATA_KEY);
    if (!userStr) return null;
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

// ============================================
// LOGOUT - CLEAR ALL AUTH DATA
// Removes auth token and user data from storage
// This effectively ends the user's session
// ============================================
export const logout = async (): Promise<void> => {
  await AsyncStorage.removeItem(AUTH_TOKEN_KEY);   // Remove auth token
  await AsyncStorage.removeItem(USER_DATA_KEY);    // Remove user data
  await AsyncStorage.removeItem("userSession");   // Remove any session data
};

// ============================================
// CHECK IF USER IS AUTHENTICATED
// Returns true if a valid (non-expired) auth token exists
// ============================================
export const isAuthenticated = async (): Promise<boolean> => {
  const token = await getAuthToken();  // Attempt to get valid token
  return token !== null;               // True if token exists and is valid
};
