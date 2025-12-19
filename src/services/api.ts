import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// API CONFIGURATION
// Professor's API - CITC USTP CDO
// ============================================
const BASE_URL = 'https://citc-ustpcdo.com/api/v1/';

// ============================================
// CREATE AXIOS INSTANCE
// Configured with base URL and default headers
// ============================================
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ============================================
// REQUEST INTERCEPTOR
// Automatically attach auth token to requests
// ============================================
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const tokenStr = await AsyncStorage.getItem('auth_token');
      if (tokenStr) {
        const authToken = JSON.parse(tokenStr);
        if (authToken?.token) {
          config.headers.Authorization = `Token ${authToken.token}`;
        }
      }
    } catch (error) {
      console.log('Error getting auth token:', error);
    }
    
    // Log request for debugging
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    
    return config;
  },
  (error: AxiosError) => {
    console.log('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// ============================================
// RESPONSE INTERCEPTOR
// Handle responses and errors globally
// ============================================
api.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.status} ${response.config.url}`);
    return response;
  },
  async (error: AxiosError) => {
    console.log('[API Response Error]', error.response?.status, error.message);
    
    // Handle 401 Unauthorized - token expired
    if (error.response?.status === 401) {
      console.log('Token expired, clearing auth data...');
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user_data');
      // You can trigger a logout event here if needed
    }
    
    return Promise.reject(error);
  }
);

// ============================================
// API METHODS
// Common HTTP methods for API calls
// ============================================

// GET request
export const get = async <T>(url: string, params?: object): Promise<T> => {
  const response = await api.get<T>(url, { params });
  return response.data;
};

// POST request
export const post = async <T>(url: string, data?: object): Promise<T> => {
  const response = await api.post<T>(url, data);
  return response.data;
};

// PUT request
export const put = async <T>(url: string, data?: object): Promise<T> => {
  const response = await api.put<T>(url, data);
  return response.data;
};

// PATCH request
export const patch = async <T>(url: string, data?: object): Promise<T> => {
  const response = await api.patch<T>(url, data);
  return response.data;
};

// DELETE request
export const del = async <T>(url: string): Promise<T> => {
  const response = await api.delete<T>(url);
  return response.data;
};

// ============================================
// JSONPLACEHOLDER API ENDPOINTS
// Free fake API - https://jsonplaceholder.typicode.com
// ============================================

// Post interface from JSONPlaceholder
export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

// User interface from JSONPlaceholder
export interface ApiUser {
  id: number;
  name: string;
  username: string;
  email: string;
}

// Fetch all posts
export const fetchPosts = async () => {
  const response = await get<Post[]>('/posts');
  console.log('[API] Fetched', response.length, 'posts');
  return response;
};

// Fetch single post
export const fetchPostById = async (id: number) => {
  const response = await get<Post>(`/posts/${id}`);
  console.log('[API] Fetched post:', response.title);
  return response;
};

// Create a post (simulates login/action)
export const createPost = async (title: string, body: string, userId: number = 1) => {
  const response = await post<Post & { id: number }>('/posts', { title, body, userId });
  console.log('[API] Created post with ID:', response.id);
  return response;
};

// Fetch all users
export const fetchUsers = async () => {
  const response = await get<ApiUser[]>('/users');
  console.log('[API] Fetched', response.length, 'users');
  return response;
};

// Fetch single user
export const fetchUserById = async (id: number) => {
  const response = await get<ApiUser>(`/users/${id}`);
  console.log('[API] Fetched user:', response.name);
  return response;
};

// Update a post
export const updatePost = async (id: number, title: string, body: string) => {
  const response = await put<Post>(`/posts/${id}`, { title, body, userId: 1 });
  console.log('[API] Updated post:', response.title);
  return response;
};

// Delete a post
export const deletePost = async (id: number) => {
  await del(`/posts/${id}`);
  console.log('[API] Deleted post with id:', id);
};

// ============================================
// TEST FUNCTION - Call this to verify API works
// ============================================
export const testApiConnection = async () => {
  console.log('========== TESTING JSONPLACEHOLDER API ==========');
  
  try {
    // Test 1: Fetch users
    console.log('\n[Test 1] Fetching users...');
    const users = await fetchUsers();
    console.log('✓ Success! Got', users.length, 'users');
    console.log('First user:', users[0].name, '-', users[0].email);
    
    // Test 2: Create a post (simulates login action)
    console.log('\n[Test 2] Creating a post (simulating login)...');
    const newPost = await createPost('Login Request', 'User authentication attempt');
    console.log('✓ Success! Server responded with ID:', newPost.id);
    
    // Test 3: Fetch posts
    console.log('\n[Test 3] Fetching posts...');
    const posts = await fetchPosts();
    console.log('✓ Success! Got', posts.length, 'posts');
    
    console.log('\n========== ALL TESTS PASSED ==========');
    return { success: true, message: 'API connection working!' };
  } catch (error: any) {
    console.log('✗ API Test Failed:', error.message);
    return { success: false, message: error.message };
  }
};

// Export the axios instance for custom usage
export default api;
