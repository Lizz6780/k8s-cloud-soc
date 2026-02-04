import { useMemo } from "react";

const riskToColor = (value = 0) => {
  const intensity = Math.min(value / 200, 1);
  return `rgba(220, 38, 38, ${intensity})`;
};

export default function MitreGrid({ alerts }) {
  const cells = useMemo(() => {
    const map = new Map();
    alerts.forEach((a) => {
      const tactic = a.stage;
      const tech = a.mitre?.technique;
      if (!tactic || !tech) return;

      const key = `${tactic}:${tech}`;
      map.set(key, (map.get(key) || 0) + (a.risk_score || 0));
    });

    return Array.from(map.entries()).map(([key, value]) => {
      const [tactic, technique] = key.split(":");
      return { key, tactic, technique, value };
    });
  }, [alerts]);

  return (
    <div className="mitre-grid">
      <h2>MITRE ATTACK Heatmap</h2>
      {cells.length === 0 ? (
        <div>No alerts yet.</div>
      ) : (
        cells.map((cell) => (
          <div
            key={cell.key}
            className="mitre-cell"
            style={{
              backgroundColor: riskToColor(cell.value),
              color: cell.value > 60 ? "#fff" : "#000",
              padding: "8px 10px",
              margin: "6px 0",
              borderRadius: 6,
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <span>{cell.tactic}</span>
            <span>{cell.technique}</span>
            <strong>{cell.value}</strong>
          </div>
        ))
      )}
    </div>
  );
}
