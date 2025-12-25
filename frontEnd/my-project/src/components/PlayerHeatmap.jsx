/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useRef, useState } from "react";

const STADIUM_WIDTH = 60;
const STADIUM_HEIGHT = 100;

export default function PlayerHeatmap({ history, width = 500, height = 850  }) {
  const canvasRef = useRef(null);
  const [heatmap, setHeatmap] = useState({});
  const [imgLoaded, setImgLoaded] = useState(false);

  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));

  useEffect(() => {
    if (!history?.length) return;

    setHeatmap(prev => {
      const map = { ...prev };
      const last = history.at(-1);

      last?.heatmap_update?.add?.forEach(pos => {
        const x = clamp(pos % STADIUM_WIDTH, 0, STADIUM_WIDTH - 1);
        const y = clamp(Math.floor(pos / STADIUM_WIDTH), 0, STADIUM_HEIGHT - 1);
        const key = `${x},${y}`;
        map[key] = (map[key] || 0) + 1;
      });

      last?.heatmap_update?.remove?.forEach(pos => {
        const x = clamp(pos % STADIUM_WIDTH, 0, STADIUM_WIDTH - 1);
        const y = clamp(Math.floor(pos / STADIUM_WIDTH), 0, STADIUM_HEIGHT - 1);
        delete map[`${x},${y}`];
      });

      return map;
    });
  }, [history]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const img = new Image();
    img.src =
      "https://images.unsplash.com/photo-1546608235-3310a2494cdf?q=80&w=600";
    img.onload = () => setImgLoaded(true);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      if (imgLoaded) ctx.drawImage(img, 0, 0, width, height);

      Object.entries(heatmap).forEach(([key, intensity]) => {
        const [x, y] = key.split(",").map(Number);

        const px = (x / STADIUM_WIDTH) * width;
        const py = (y / STADIUM_HEIGHT) * height;

        const radius = Math.min(15 + intensity * 4, 45);
        const alpha = Math.min(intensity * 0.25, 0.5);

        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
        grad.addColorStop(0, `rgba(255,0,0,${alpha})`);
        grad.addColorStop(0.6, `rgba(255,120,0,${alpha * 0.6})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(draw);
    };

    draw();
  }, [heatmap, imgLoaded, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="rounded-xl border border-gray-700 shadow-lg"
    />
  );
}
