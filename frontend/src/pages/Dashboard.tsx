import { TaskForm } from "../components/TaskForm";
import { TaskList } from "../components/TaskList";
import { NotificationPanel } from "../components/NotificationPanel";

type Props = {
  user?: { name: string; email: string };
};

export default function Dashboard({ user }: Props) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Collaborative Task Manager</p>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          </div>
          {user && (
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <TaskForm />
            <TaskList />
          </div>
          <NotificationPanel />
        </div>
      </main>
    </div>
  );
}
