import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { io, Socket } from "socket.io-client";
import type { Task, TaskFilters } from "../api/tasks";
import { deleteTask, fetchTasks, fetchUsers, updateTask } from "../api/tasks";
import { loadToken } from "../utils/token";

const wsUrl = import.meta.env.VITE_WS_URL ?? "http://localhost:5000";

const priorityColor: Record<Task["priority"], string> = {
  LOW: "bg-emerald-100 text-emerald-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-amber-100 text-amber-700",
  URGENT: "bg-rose-100 text-rose-700",
};

const statusColor: Record<Task["status"], string> = {
  TODO: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  REVIEW: "bg-purple-100 text-purple-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
};

export const TaskList = () => {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<TaskFilters>({ sort: "asc" });

  const { data: users } = useQuery({ queryKey: ["users"], queryFn: fetchUsers });

  const tasksQuery = useQuery({
    queryKey: ["tasks", filters],
    queryFn: () => fetchTasks(filters),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Task> }) =>
      updateTask(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  useEffect(() => {
    const token = loadToken();
    const socket: Socket = io(wsUrl, {
      auth: { token },
      withCredentials: true,
    });
    const handler = () => queryClient.invalidateQueries({ queryKey: ["tasks"] });

    socket.on("task:updated", handler);
    socket.on("task:assigned", handler);
    return () => {
      socket.off("task:updated", handler);
      socket.off("task:assigned", handler);
      socket.disconnect();
    };
  }, [queryClient]);

  const overdueCount = useMemo(
    () =>
      tasksQuery.data?.filter(
        (task) => new Date(task.dueDate).getTime() < Date.now()
      ).length ?? 0,
    [tasksQuery.data]
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">
            Tasks {overdueCount ? `(Overdue: ${overdueCount})` : ""}
          </h3>
          <p className="text-sm text-slate-500">
            Filter by status or priority and sort by due date.
          </p>
        </div>
        <div className="flex gap-2">
          <select
            className="rounded-md border border-slate-300 px-2 py-1 text-sm"
            value={filters.status ?? ""}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                status: e.target.value ? (e.target.value as Task["status"]) : undefined,
              }))
            }
          >
            <option value="">All statuses</option>
            {Object.keys(statusColor).map((status) => (
              <option key={status} value={status}>
                {status.replace("_", " ")}
              </option>
            ))}
          </select>
          <select
            className="rounded-md border border-slate-300 px-2 py-1 text-sm"
            value={filters.priority ?? ""}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                priority: e.target.value
                  ? (e.target.value as Task["priority"])
                  : undefined,
              }))
            }
          >
            <option value="">All priorities</option>
            {Object.keys(priorityColor).map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          <select
            className="rounded-md border border-slate-300 px-2 py-1 text-sm"
            value={filters.sort ?? "asc"}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, sort: e.target.value as "asc" | "desc" }))
            }
          >
            <option value="asc">Due date ↑</option>
            <option value="desc">Due date ↓</option>
          </select>
        </div>
      </div>

      {tasksQuery.isLoading && (
        <div className="p-4">
          <div className="h-12 bg-slate-100 animate-pulse rounded-md" />
        </div>
      )}

      {!tasksQuery.isLoading && tasksQuery.data?.length === 0 && (
        <p className="p-4 text-sm text-slate-500">No tasks yet.</p>
      )}

      <ul className="divide-y divide-slate-100">
        {tasksQuery.data?.map((task) => (
          <li key={task.id} className="p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">
                  Due {new Date(task.dueDate).toLocaleDateString()}
                </p>
                <h4 className="text-base font-semibold text-slate-800">{task.title}</h4>
                <p className="text-sm text-slate-600">{task.description}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-semibold ${priorityColor[task.priority]}`}
                  >
                    {task.priority}
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-semibold ${statusColor[task.status]}`}
                  >
                    {task.status.replace("_", " ")}
                  </span>
                  {task.assigned && (
                    <span className="text-xs text-slate-500">
                      Assigned to {task.assigned.name}
                    </span>
                  )}
                </div>
              </div>
              <button
                className="text-sm text-rose-600 hover:text-rose-700"
                onClick={() => deleteMutation.mutate(task.id)}
              >
                Delete
              </button>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <select
                className="rounded-md border border-slate-300 px-2 py-1 text-sm"
                value={task.status}
                onChange={(e) =>
                  updateMutation.mutate({
                    id: task.id,
                    payload: { status: e.target.value as Task["status"] },
                  })
                }
              >
                {Object.keys(statusColor).map((status) => (
                  <option key={status} value={status}>
                    {status.replace("_", " ")}
                  </option>
                ))}
              </select>
              <select
                className="rounded-md border border-slate-300 px-2 py-1 text-sm"
                value={task.assignedToId}
                onChange={(e) =>
                  updateMutation.mutate({
                    id: task.id,
                    payload: { assignedToId: e.target.value },
                  })
                }
              >
                {users?.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

