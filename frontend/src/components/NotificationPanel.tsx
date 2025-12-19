import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Notification } from "../api/notifications";
import { fetchNotifications, markNotificationRead } from "../api/notifications";
import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
import { loadToken } from "../utils/token";

const wsUrl = import.meta.env.VITE_WS_URL ?? "http://localhost:5000";

export const NotificationPanel = () => {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
  });

  const mutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  useEffect(() => {
    const token = loadToken();
    const socket: Socket = io(wsUrl, { auth: { token }, withCredentials: true });
    const handler = () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    socket.on("task:assigned", handler);
    return () => {
      socket.off("task:assigned", handler);
      socket.disconnect();
    };
  }, [queryClient]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-slate-800">Notifications</h3>
        <span className="text-xs text-slate-500">
          {data?.length ?? 0} unread
        </span>
      </div>
      <ul className="space-y-2">
        {data?.map((notification: Notification) => (
          <li
            key={notification.id}
            className="flex items-start justify-between gap-3 rounded-md border border-slate-100 px-3 py-2"
          >
            <div>
              <p className="text-sm text-slate-800">{notification.message}</p>
              <p className="text-xs text-slate-500">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </div>
            {!notification.read && (
              <button
                className="text-xs font-semibold text-indigo-600"
                onClick={() => mutation.mutate(notification.id)}
              >
                Mark read
              </button>
            )}
          </li>
        ))}
        {!data?.length && (
          <p className="text-sm text-slate-500">No unread notifications.</p>
        )}
      </ul>
    </div>
  );
};

