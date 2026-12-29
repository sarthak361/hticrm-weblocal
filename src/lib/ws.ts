"use client";

import { useEffect, useRef, useState } from "react";
import { WS_URL } from "./api";

export interface WsEvent {
  event?: string;
  id?: string;
  entityType?: string;
  entityId?: string;
  parentType?: string;
  parentId?: string;
  [key: string]: unknown;
}

export function useNotificationsWs(
  token: string | null,
  onEvent: (event: WsEvent) => void
) {
  const [connected, setConnected] = useState(false);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!token) {
      setConnected(false);
      return;
    }

    let closedByUser = false;
    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;

    const connect = () => {
      try {
        socket = new WebSocket(WS_URL, ["Bearer", token]);
      } catch {
        setConnected(false);
        return;
      }

      socket.onopen = () => setConnected(true);
      socket.onclose = () => {
        setConnected(false);
        if (!closedByUser) {
          reconnectTimer = window.setTimeout(connect, 5000);
        }
      };
      socket.onerror = () => setConnected(false);
      socket.onmessage = (msg) => {
        try {
          const parsed = JSON.parse(String(msg.data)) as WsEvent;
          onEventRef.current(parsed);
        } catch {
          onEventRef.current({ event: "message", raw: msg.data });
        }
      };
    };

    connect();

    return () => {
      closedByUser = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [token]);

  return { connected };
}
