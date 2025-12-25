// usePlayerLiveData.js
import { useEffect, useState, useRef } from "react";

export default function usePlayerLiveData(
  playerId,
  url = "ws://127.0.0.1:8765"
) {
  const [history, setHistory] = useState([]);
  const wsRef = useRef(null);
  const retryTimeout = useRef(null);
  const lastPushRef = useRef(0);

  useEffect(() => {
    let active = true;

    const connect = () => {
      if (!active) return;

      wsRef.current = new WebSocket(url);

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.player_id.toString() !== playerId?.toString()) return;

          const now = Date.now();

          // ⏱ تحديث كل 3 ثواني
          if (now - lastPushRef.current < 3000) return;
          lastPushRef.current = now;

          setHistory(prev => {
            const entry = {
              timestamp: new Date(data.timestamp),
              matchTimer: data.match_timer, // ⬅ من الباك
              speed: data.speed?.current || 0,
              acceleration: data.acceleration?.current || 0,
              heartRate: data.heart_rate?.current || 0,
              heatmap_update: data.heatmap_update,
            };

            const updated = [...prev, entry];

            // آخر 3 دقائق
            const cutoff = now - 3 * 60 * 1000;
            return updated.filter(
              h => h.timestamp.getTime() >= cutoff
            );
          });

        } catch (e) {
          console.error("WS parse error", e);
        }
      };

      wsRef.current.onclose = () => {
        retryTimeout.current = setTimeout(connect, 2000);
      };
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
