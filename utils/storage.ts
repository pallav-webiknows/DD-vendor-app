import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "auth_token";
const BRANCH_KEY = "SELECTED_BRANCH";
export const saveToken = (token: string) =>
  SecureStore.setItemAsync(TOKEN_KEY, token);

export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);

export const removeToken = () => SecureStore.deleteItemAsync(TOKEN_KEY);

export const saveBranch = async (branch: any) => {
  await AsyncStorage.setItem(BRANCH_KEY, JSON.stringify(branch));
};

export const getBranch = async () => {
  const data = await AsyncStorage.getItem(BRANCH_KEY);
  return data ? JSON.parse(data) : null;
};

export const clearBranch = async () => {
  await AsyncStorage.removeItem(BRANCH_KEY);
};
