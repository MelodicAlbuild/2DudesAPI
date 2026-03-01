import type { Server as SocketIOServer } from "socket.io";

let io: SocketIOServer | null = null;

export function setSocketServer(server: SocketIOServer) {
  io = server;
}

export function getSocketServer(): SocketIOServer | null {
  return io;
}

export function emit(event: string, data: unknown) {
  if (io) {
    io.emit(event, data);
  }
}
