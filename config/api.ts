import axios from "axios";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL, // keep flexible
  timeout: 10000,
});

// interceptors (optional but recommended)
api.interceptors.request.use((config) => {
  // attach auth token
  const token = ""; // fetch from secure store
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
