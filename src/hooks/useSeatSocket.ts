"use client";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { SeatState } from "@/types";

/** Pushes live seat updates from the backend WebSocket into the TanStack cache. Falls back to polling if unavailable. */
export function useSeatSocket(tripId: string) {
  const qc = useQueryClient();
  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_WS_URL;
    if (!base) return;
    let ws: WebSocket | null = null, retry = 0, closed = false, timer: ReturnType<typeof setTimeout>;
    const connect = () => {
      ws = new WebSocket(`${base}/trips/${tripId}/seats`);
      ws.onopen = () => { retry = 0; };
      ws.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data) as { type: string; seats?: SeatState[] };
          if (msg.type === "seat_update" && msg.seats) qc.setQueryData(["seats", tripId], { seats: msg.seats });
        } catch { /* ignore malformed frames */ }
      };
      ws.onclose = () => { if (!closed) timer = setTimeout(connect, Math.min(1000 * 2 ** retry++, 15000)); };
    };
    connect();
    return () => { closed = true; clearTimeout(timer); ws?.close(); };
  }, [tripId, qc]);
}
