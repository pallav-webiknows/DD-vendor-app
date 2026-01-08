import axios from "axios";
import { getAuthToken } from "@/utils/authToken";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "https://default.api.url";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
