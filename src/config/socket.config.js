import { Server } from 'socket.io';

// Este módulo no importa nada del proyecto: server.js lo inicializa y los services
// lo usan para emitir, sin imports circulares.
let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer);
  return io;
};

export const emitEvent = (event, data) => {
  io?.emit(event, data);
};
