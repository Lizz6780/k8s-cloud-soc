import { useMemo } from "react";

export default function AlertSparkline({ alerts, points = 30 }) {
  const data = useMemo(() => {
    const now = Date.now();
    const bucketMs = 60 * 1000;
    const series = Array.from({ length: points }, () => 0);

    alerts.forEach((a) => {
      const ts = Date.parse(a.timestamp || "");
      if (Number.isNaN(ts)) return;
      const diff = now - ts;
      const bucket = Math.floor(diff / bucketMs);
      if (bucket < 0 || bucket >= points) return;
      const idx = points - 1 - bucket;
      series[idx] += 1;
    });

    return series;
  }, [alerts, points]);

  const max = Math.max(1, ...data);
  const width = 160;
  const height = 36;
  const step = width / (data.length - 1 || 1);
  const pointsStr = data
    .map((v, i) => {
      const x = i * step;
      const y = height - (v / max) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="sparkline">
      <div className="sparkline-label">Last {points} min</div>
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
        <polyline
          fill="none"
          stroke="#1d4ed8"
          strokeWidth="2"
          points={pointsStr}
        />
        <polyline
          fill="none"
          stroke="#93c5fd"
          strokeWidth="1"
          points={pointsStr}
          transform="translate(0,1)"
          opacity="0.6"
        />
      </svg>
    </div>
  );
}
