// usePlayerLiveData.js
import { useEffect, useState, useRef } from "react";

export default function usePlayerLiveData(playerId, url = "ws://127.0.0.1:8765") {
  const [history, setHistory] = useState([]);
  const wsRef = useRef(null);
  const retryTimeout = useRef(null);

  useEffect(() => {
    let active = true;

    const connect = () => {
      if (!active) return;

      console.log("Trying to connect to WebSocket at", url);
      wsRef.current = new WebSocket(url);

      wsRef.current.onopen = () => console.log("Connected to WebSocket");

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          // تأكد من مطابقة الـ player_id كـ string
          if (data.player_id.toString() !== playerId.toString()) return;

          console.log("WS message received:", data);

          setHistory(prev => {
            const nowMs = new Date(data.timestamp).getTime();
            const newEntry = {
              timestamp: new Date(data.timestamp),
              matchTimer: data.match_timer, // ✅ ده الجديد
              speed: data.speed?.current || 0,
                match_timer: data.match_timer,

              acceleration: data.acceleration?.current || 0,
              heartRate: data.heart_rate?.current || 0,
              heatmap_update: data.heatmap_update
            };

            const newHistory = [...prev, newEntry];

            // فلترة آخر 3 دقائق
            const cutoffMs = nowMs - 3 * 60 * 1000;
            return newHistory.filter(h => h.timestamp.getTime() >= cutoffMs);
          });
        } catch (e) {
          console.error("Invalid WS data", e);
        }
      };

      wsRef.current.onclose = (e) => {
        console.log("WebSocket closed", e);
        retryTimeout.current = setTimeout(connect, 2000);
      };

      wsRef.current.onerror = (err) => console.error("WS error", err);
    };

    connect();

    return () => {
      active = false;
      wsRef.current?.close();
      retryTimeout.current && clearTimeout(retryTimeout.current);
    };
  }, [playerId, url]);

  return history;
}
