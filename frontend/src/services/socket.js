import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

let socketInstance = null;

export const getSocket = () => {
  if (!socketInstance) {
    const host = window.location.hostname || 'localhost';
    const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    // Direct socket connection to Flask-SocketIO backend on port 5000 or relative proxy
    const socketUrl = process.env.NODE_ENV === 'production' 
      ? window.location.origin 
      : `${protocol}//${host}:5000`;

    socketInstance = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 20,
      reconnectionDelay: 1000,
      autoConnect: true
    });
  }
  return socketInstance;
};

export const useSocketTelemetry = (onTelemetryUpdate, onNewAlert) => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = getSocket();

    function handleConnect() {
      setIsConnected(true);
    }

    function handleDisconnect() {
      setIsConnected(false);
    }

    function handleTelemetry(data) {
      if (onTelemetryUpdate) {
        onTelemetryUpdate(data);
      }
    }

    function handleAlert(alert) {
      if (onNewAlert) {
        onNewAlert(alert);
      }
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('telemetry_update', handleTelemetry);
    socket.on('new_alert', handleAlert);

    if (socket.connected) {
      setIsConnected(true);
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('telemetry_update', handleTelemetry);
      socket.off('new_alert', handleAlert);
    };
  }, [onTelemetryUpdate, onNewAlert]);

  return { isConnected };
};
