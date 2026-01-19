import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
// const API_BASE_URL = "http://192.168.43.129:3001/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 150000,
});

export const uploadApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("auth_token");
  console.log("➡️ UPLOAD REQUEST");
  console.log("METHOD:", config.method?.toUpperCase());
  console.log("URL:", config.baseURL + config.url);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

uploadApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("auth_token");
  console.log("➡️ UPLOAD REQUEST");
  console.log("METHOD:", config.method?.toUpperCase());
  console.log("URL:", config.baseURL + config.url);

  // Always set multipart header for uploads
  // config.headers["Content-Type"] = "multipart/form-data";

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
