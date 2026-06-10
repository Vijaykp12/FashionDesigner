// `lib/api.ts` (Axios Client)

// ```typescript
// // lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional: Add an interceptor to attach JWT token
api.interceptors.request.use(async (config) => {
  // Assuming Firebase client-side SDK is used to get ID token
  const user = /* await firebase.auth().currentUser; */ null; // Placeholder for Firebase user
  const token = user ? /* await user.getIdToken() */ 'DUMMY_JWT_TOKEN' : null;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;