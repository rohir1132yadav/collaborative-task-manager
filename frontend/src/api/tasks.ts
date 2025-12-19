import { apiClient } from "./client";

export type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "COMPLETED";
  creatorId: string;
  assignedToId: string;
  creator?: { id: string; name: string };
  assigned?: { id: string; name: string };
};

export type TaskFilters = {
  status?: Task["status"];
  priority?: Task["priority"];
  sort?: "asc" | "desc";
  assignedTo?: string;
  createdBy?: string;
  overdue?: boolean;
};

export const fetchTasks = async (filters: TaskFilters) => {
  const res = await apiClient.get<Task[]>("/tasks", { params: filters });
  return res.data;
};

export const fetchTask = async (id: string) => {
  const res = await apiClient.get<Task>(`/tasks/${id}`);
  return res.data;
};

export const createTask = async (
  payload: Omit<Task, "id" | "creatorId" | "status"> & { status?: Task["status"] }
) => {
  const res = await apiClient.post<Task>("/tasks", payload);
  return res.data;
};

export const updateTask = async (
  id: string,
  payload: Partial<
    Pick<Task, "title" | "description" | "dueDate" | "priority" | "status" | "assignedToId">
  >
) => {
  const res = await apiClient.patch<Task>(`/tasks/${id}`, payload);
  return res.data;
};

export const deleteTask = async (id: string) => {
  await apiClient.delete(`/tasks/${id}`);
};

export const fetchUsers = async () => {
  const res = await apiClient.get<{ id: string; name: string; email: string }[]>(
    "/users"
  );
  return res.data;
};

