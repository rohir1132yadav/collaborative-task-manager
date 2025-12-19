import { Server, Socket } from "socket.io";

export const taskSocket = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    socket.on("task:update", (task: unknown) => {
      socket.broadcast.to("tasks").emit("task:updated", task);
    });
  });
};
