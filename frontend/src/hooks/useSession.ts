import { useQuery } from "@tanstack/react-query";
import { fetchMe } from "../api/auth";

export const useSession = () =>
  useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      try {
        return await fetchMe();
      } catch (error: any) {
        // Silently handle connection errors - don't log to console
        if (error.name === "ConnectionError" || error.message?.includes("Cannot connect to server")) {
          // Return null to indicate no session, but don't throw
          throw error;
        }
        throw error;
      }
    },
    // Don't throw errors for network issues - just treat as unauthenticated
    throwOnError: false,
    // Don't retry on connection errors
    retry: (failureCount, error: any) => {
      if (error?.name === "ConnectionError" || error?.message?.includes("Cannot connect to server")) {
        return false;
      }
      return failureCount < 1;
    },
  });

