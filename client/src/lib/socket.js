import { io } from 'socket.io-client';
import { API_BASE } from './api';

export function createTripSocket(token) {
  return io(`${API_BASE}/trip`, {
    auth: { token },
    autoConnect: true,
    reconnection: true,
  });
}