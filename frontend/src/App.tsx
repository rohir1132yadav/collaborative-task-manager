import { useQueryClient } from "@tanstack/react-query";
import { Login } from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { useSession } from "./hooks/useSession";

function App() {
  const queryClient = useQueryClient();
  const { data, isLoading, isSuccess } = useSession();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-10 w-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isSuccess) {
    return <Login onLogin={() => queryClient.invalidateQueries({ queryKey: ["me"] })} />;
  }

  return <Dashboard user={data} />;
}

export default App;
