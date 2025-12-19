import { apiClient } from "./client";
import { saveToken, clearToken } from "../utils/token";

export type AuthResponse = {
  user: { id: string; name: string; email: string };
  token: string;
};

export const login = async (data: { email: string; password: string }) => {
  const res = await apiClient.post<AuthResponse>("/auth/login", data);
  saveToken(res.data.token);
  return res.data;
};

export const register = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  const res = await apiClient.post<AuthResponse>("/auth/register", data);
  saveToken(res.data.token);
  return res.data;
};

export const logout = () => {
  clearToken();
};

export const fetchMe = async () => {
  try {
    const res = await apiClient.get("/auth/me");
    return res.data as { id: string; name: string; email: string };
  } catch (error: any) {
    // Silently handle connection errors - don't throw to avoid console errors
    if (error.name === "ConnectionError" || error.message?.includes("Cannot connect to server")) {
      throw error; // Re-throw but it will be handled by React Query silently
    }
    throw error;
  }
};

