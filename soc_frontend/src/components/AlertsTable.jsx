const riskColor = (score = 0) => {
  if (score >= 80) return "#dc2626";
  if (score >= 50) return "#f59e0b";
  return "#16a34a";
};

import { useEffect } from "react";

export default function AlertsTable({ alerts, selectedId, onSelect }) {
  if (!alerts || alerts.length === 0) {
    return <div className="alerts-table">No alerts yet.</div>;
  }

  useEffect(() => {
    if (!selectedId) return;
    const el = document.getElementById(`alert-${selectedId}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [selectedId]);

  return (
    <div className="alerts-table">
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Severity</th>
            <th>Rule</th>
            <th>Stage</th>
            <th>Pod</th>
            <th>Namespace</th>
            <th>Risk</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((a) => (
            <tr
              key={a.id}
              id={`alert-${a.id}`}
              className={a.id === selectedId ? "row-selected" : ""}
              onClick={() => onSelect?.(a.id)}
            >
              <td>{a.timestamp}</td>
              <td>{a.severity}</td>
              <td>{a.rule}</td>
              <td>{a.stage}</td>
              <td>{a.target?.pod}</td>
              <td>{a.target?.namespace}</td>
              <td style={{ color: riskColor(a.risk_score), fontWeight: 600 }}>
                {a.risk_score}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
