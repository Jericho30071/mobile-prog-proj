import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// ============================================
// API CONFIGURATION
// Professor's API - CITC USTP CDO
// ============================================
const API_BASE_URL = 'https://citc-ustpcdo.com/api/v1/';

// ============================================
// USER INTERFACE
// Defines the structure of a user object from API
// ============================================
export interface User {
  id: string;           // Unique user identifier
  name: string;         // User's display name
  email: string;        // User's email address
  id_number?: string;   // ID number used for login
  first_name?: string;  // First name from API
  last_name?: string;   // Last name from API
  department?: {
    id: number;
    name: string;
    code: string;
    college: number;
  };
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
  const emailRegex = /^[a-zA-Z0-9.*%=]+@[a-zA-Z]{2,}\.([a-zA-Z]{2,}.[a-zA-Z]{2,}|[a-zA-Z]{2,})$/;
  return emailRegex.test(email);
};

// Validate password (minimum 6 characters)
export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

// Login function - validates credentials and returns auth token
// Uses ID Number for authentication (reverting based on API response)
export const login = async (
  email: string,
  password: string
): Promise<{ success: boolean; error?: string; authToken?: AuthToken }> => {
  // Trim inputs
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedPassword = password.trim();

  // Validate email or ID number
  if (!trimmedEmail) {
    return { success: false, error: "Email or ID number is required" };
  }
  
  // Check if it's an email format or ID number (digits)
  const isEmail = validateEmail(trimmedEmail);
  const isIdNumber = /^\d+$/.test(trimmedEmail);
  
  if (!isEmail && !isIdNumber) {
    return { success: false, error: "Please enter a valid email address or ID number" };
  }

  // Try both email and id_number fields
  console.log("[API] Will try both email and id_number fields for login");

  // Validate password
  if (!trimmedPassword) {
    return { success: false, error: "Password is required" };
  }
  if (!validatePassword(trimmedPassword)) {
    return { success: false, error: "Password must be at least 6 characters" };
  }

  // ============================================
  // CALL API FOR LOGIN (Token-Based Auth)
  // Endpoint: POST /auth/token/login/
  // Body: { email, password }
  // Response: { auth_token }
  // ============================================
  
  // Create axios instance for API
  const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000, // Increased timeout to 30 seconds
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  });
  
  try {
    console.log("\n========== API LOGIN REQUEST ==========");
    console.log("[API] Testing connectivity to:", API_BASE_URL);
    
    // First test basic connectivity
    try {
      await api.get("/", { timeout: 10000 });
      console.log("[API] Server is reachable");
    } catch (connectivityError: any) {
      console.log("[API] Connectivity test failed:", connectivityError.message);
      if (connectivityError.code === 'ECONNABORTED') {
        return { 
          success: false, 
          error: "Cannot connect to server - Please check if the server is running and accessible" 
        };
      }
    }
    
    console.log("[API] POST", API_BASE_URL + "auth/token/login/");
    
    // Try login with email first
    console.log("[API] Trying login with email field...");
    console.log("[API] Request Body:", JSON.stringify({ 
      email: trimmedEmail, 
      password: "******" // Don't log actual password
    }));
    
    let loginResponse;
    try {
      loginResponse = await api.post("auth/token/login/", {
        email: trimmedEmail,
        password: trimmedPassword
      });
      console.log("[API] Email login successful!");
    } catch (emailError: any) {
      console.log("[API] Email login failed, trying with id_number...");
      
      // Try with id_number field (using email as id_number)
      console.log("[API] Request Body:", JSON.stringify({ 
        id_number: trimmedEmail, 
        password: "******" // Don't log actual password
      }));
      
      loginResponse = await api.post("auth/token/login/", {
        id_number: trimmedEmail,
        password: trimmedPassword
      });
      console.log("[API] ID number login successful!");
    }
    
    console.log("[API] Login Response Status:", loginResponse.status);
    console.log("[API] Auth Token:", loginResponse.data.auth_token);
    
    const authTokenValue = loginResponse.data.auth_token;
    
    // Step 2: Get user profile
    console.log("\n[API] GET", API_BASE_URL + "auth/users/me/");
    const profileResponse = await api.get("auth/users/me/", {
      headers: {
        'Authorization': `Token ${authTokenValue}`
      }
    });
    
    console.log("[API] Profile Response Status:", profileResponse.status);
    console.log("[API] User Data:", JSON.stringify(profileResponse.data, null, 2));
    
    const userData = profileResponse.data;
    
    // Log user credentials to console
    console.log("\n========== USER CREDENTIALS ==========");
    console.log("[USER] ID:", userData.id);
    console.log("[USER] Name:", `${userData.first_name} ${userData.last_name}`);
    console.log("[USER] Email:", userData.email);
    console.log("[USER] ID Number:", userData.id_number);
    if (userData.department) {
      console.log("[USER] Department:", userData.department.name);
    }
    console.log("====================================\n");
    
    // Create user object from API response
    const user: User = {
      id: userData.id?.toString() || generateUserId(),
      name: `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || trimmedEmail,
      email: userData.email || trimmedEmail,
      id_number: userData.id_number,
      first_name: userData.first_name,
      last_name: userData.last_name,
      department: userData.department,
    };

    // Create AuthToken from API response
    const authToken: AuthToken = {
      token: authTokenValue,
      user,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    // Persist to storage
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(authToken));
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
    await AsyncStorage.setItem("profile", JSON.stringify({ name: user.name, email: user.email }));

    console.log("✅ LOGIN SUCCESSFUL!");
    console.log("Logged in as:", user.name);
    
    return { success: true, authToken };
    
  } catch (apiError: any) {
    console.log("\n========== API LOGIN ERROR ==========");
    console.log("[ERROR] Status:", apiError.response?.status);
    console.log("[ERROR] Message:", apiError.message);
    if (apiError.response?.data) {
      console.log("[ERROR] Response:", JSON.stringify(apiError.response.data, null, 2));
    }
    console.log("=====================================\n");
    
    // Handle specific error cases
    if (apiError.code === 'ECONNABORTED') {
      return { 
        success: false, 
        error: "Request timeout - The server is taking too long to respond. Please check your connection and try again." 
      };
    }
    
    if (apiError.code === 'ERR_NETWORK') {
      return { success: false, error: "Network error - Cannot reach server" };
    }
    
    if (apiError.response?.status === 400) {
      const errorData = apiError.response.data;
      return { success: false, error: errorData?.non_field_errors?.[0] || "Invalid credentials" };
    }
    
    if (apiError.response?.status === 401) {
      return { success: false, error: "Invalid email or password" };
    }
    
    // Return error message from API or generic error
    const errorMessage = apiError.response?.data?.non_field_errors?.[0]
      || apiError.response?.data?.message 
      || apiError.response?.data?.error 
      || "Invalid email or password";
    return { success: false, error: errorMessage };
  }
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

// Test API connectivity
export const testApiConnectivity = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    console.log("[API] Testing connectivity to:", API_BASE_URL);
    
    const api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    // Try to reach the server
    const response = await api.get("/");
    console.log("[API] Server reachable - Status:", response.status);
    
    return { success: true };
  } catch (error: any) {
    console.log("[API] Connectivity test failed:", error.message);
    
    if (error.code === 'ECONNABORTED') {
      return { 
        success: false, 
        error: "Connection timeout - Server is not responding" 
      };
    }
    
    if (error.code === 'ERR_NETWORK') {
      return { 
        success: false, 
        error: "Network error - Cannot reach server" 
      };
    }
    
    return { 
      success: false, 
      error: "Server is not accessible" 
    };
  }
};
