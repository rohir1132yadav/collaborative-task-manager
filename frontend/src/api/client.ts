import axios from "axios";

// Ensure the API URL is properly formatted
const getApiUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) {
    // Ensure it has protocol
    return envUrl.startsWith("http") ? envUrl : `http://${envUrl}`;
  }
  return "http://localhost:5000/api";
};

const API_URL = getApiUrl();

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 10000, // 10 second timeout
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors (connection refused, timeout, etc.)
    if (!error.response) {
      const isConnectionError =
        error.code === "ECONNREFUSED" ||
        error.code === "ERR_NETWORK" ||
        error.message?.includes("ERR_CONNECTION_REFUSED") ||
        error.message?.includes("Network Error");

      if (isConnectionError) {
        // Create a clean error without stack trace to minimize console noise
        const cleanError = new Error("Cannot connect to server. Please make sure the backend is running on http://localhost:5000");
        cleanError.name = "ConnectionError";
        // Suppress detailed error information
        if (cleanError.stack) {
          cleanError.stack = '';
        }
        return Promise.reject(cleanError);
      }
      return Promise.reject(
        new Error(error.message || "Network error. Please check if the backend server is running.")
      );
    }

    // Handle HTTP errors with response
    const message =
      error.response?.data?.message ?? error.message ?? "Unexpected error";
    return Promise.reject(new Error(message));
  }
);

