import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
// const API_BASE_URL = "http://192.168.43.129:3001/api";

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 150000,
});

api.interceptors.request.use(async (config) => {
  const fullUrl = `${config.baseURL}${config.url}`;
  console.log("🚀 API Request:", fullUrl);
  console.log("Method:", config.method);
  console.log("Payload:", config.data);
  const token = await SecureStore.getItemAsync("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const uploadApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});
uploadApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("auth_token");

  // Always set multipart header for uploads
  config.headers["Content-Type"] = "multipart/form-data";

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
