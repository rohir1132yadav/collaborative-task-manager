import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      // Suppress console errors for connection issues
      onError: (error: Error) => {
        // Only log non-connection errors
        if (error.name !== "ConnectionError" && !error.message.includes("Cannot connect to server")) {
          console.error("Query error:", error);
        }
      },
    },
    mutations: {
      // Suppress console errors for connection issues in mutations
      onError: (error: Error) => {
        if (error.name !== "ConnectionError" && !error.message.includes("Cannot connect to server")) {
          console.error("Mutation error:", error);
        }
      },
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>

)
