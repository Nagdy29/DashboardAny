import { useEffect, useState, useRef } from "react";

export default function usePlayerLiveData(playerId, url = "ws://127.0.0.1:8765") {
  const [history, setHistory] = useState([]);
  const wsRef = useRef(null);
  const bufferRef = useRef([]);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!playerId) return;

    let active = true;

    const connect = () => {
      if (!active) return;

      wsRef.current = new WebSocket(url);

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.player_id?.toString() !== playerId.toString()) return;

          bufferRef.current.push({
            timestamp: new Date(data.timestamp),
            matchTimer: data.match_timer,
            speed: data.speed?.current || 0,
            acceleration: data.acceleration?.current || 0,
            heartRate: data.heart_rate?.current || 0,
            heatmap_update: data.heatmap_update,
          });
        } catch (e) {
          console.error("WS parse error", e);
        }
      };

      wsRef.current.onclose = () => {
        setTimeout(connect, 2000);
      };
    };

    connect();

    // =====================
    // تحديث history كل ثانية
    // =====================
    intervalRef.current = setInterval(() => {
      setHistory(prev => {
        const lastEntry = prev[prev.length - 1] || {
          speed: 0,
          acceleration: 0,
          heartRate: 0,
          matchTimer: prev.length ? prev[prev.length - 1].matchTimer + 1 : 0,
          timestamp: new Date(),
        };

        const nextEntry = bufferRef.current.shift() || {
          ...lastEntry,
          timestamp: new Date(lastEntry.timestamp.getTime() + 1000),
          matchTimer: lastEntry.matchTimer + 1,
        };

        const merged = [...prev, nextEntry];
        const cutoff = Date.now() - 3 * 60 * 1000; // آخر 3 دقائق
        return merged.filter(h => h.timestamp.getTime() >= cutoff);
      });
    }, 1000);

    return () => {
      active = false;
      wsRef.current?.close();
      clearInterval(intervalRef.current);
    };
  }, [playerId, url]);

  return history;
}
