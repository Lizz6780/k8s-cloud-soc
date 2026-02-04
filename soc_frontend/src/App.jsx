import { useEffect, useMemo, useRef, useState } from "react";
import { useAlerts } from "./hooks/useAlerts";
import AlertsTable from "./components/AlertsTable";
import MitreGrid from "./components/MitreGrid";
import LiveLog from "./components/LiveLog";
import AlertSparkline from "./components/AlertSparkline";
import TableFilters from "./components/TableFilters";

export default function App() {
  const { alerts, wsStatus, criticalPing, soundEnabled, setSoundEnabled } =
    useAlerts();
  const [toasts, setToasts] = useState([]);
  const lastAlertId = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [filters, setFilters] = useState({
    severity: "All",
    stage: "All",
    query: "",
  });

  const statusColor =
    wsStatus === "connected"
      ? "#16a34a"
      : wsStatus === "error"
        ? "#dc2626"
        : "#64748b";

  useEffect(() => {
    if (!alerts || alerts.length === 0) return;
    const newest = alerts[0];
    if (!newest?.id || newest.id === lastAlertId.current) return;
    lastAlertId.current = newest.id;

    const toast = {
      id: newest.id,
      severity: (newest.severity || "Notice").toLowerCase(),
      title: newest.rule || "Alert",
      message: newest.raw || newest.rule || "",
    };

    setToasts((prev) => [toast, ...prev].slice(0, 4));
    const timeout = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 4500);

    return () => clearTimeout(timeout);
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return alerts.filter((a) => {
      if (filters.severity !== "All" && a.severity !== filters.severity) {
        return false;
      }
      if (filters.stage !== "All" && a.stage !== filters.stage) {
        return false;
      }
      if (!q) return true;
      const hay = [
        a.rule,
        a.stage,
        a.severity,
        a.target?.pod,
        a.target?.namespace,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [alerts, filters]);

  return (
    <div className="container page-enter">
      <div className="header-row">
        <div className="title-block">
          <h1>Cloud-Native SOC Dashboard</h1>
          <AlertSparkline alerts={alerts} points={30} />
        </div>
        <div className={`status-badge status-${wsStatus}`}>
          <span className="status-dot" style={{ backgroundColor: statusColor }} />
          <span>WS: {wsStatus}</span>
          {criticalPing > 0 && (
            <span className="status-pulse" aria-hidden="true" />
          )}
          <button
            className="sound-toggle"
            onClick={() => setSoundEnabled((v) => !v)}
            type="button"
          >
            {soundEnabled ? "Sound: On" : "Sound: Off"}
          </button>
        </div>
      </div>
      <MitreGrid alerts={alerts} />
      <LiveLog
        alerts={
          criticalOnly
            ? alerts.filter(
                (a) => String(a.severity || "").toLowerCase() === "critical"
              )
            : alerts
        }
        criticalOnly={criticalOnly}
        onToggleCritical={setCriticalOnly}
      />
      <TableFilters
        alerts={alerts}
        filters={filters}
        setFilters={setFilters}
      />
      <AlertsTable
        alerts={filteredAlerts}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      <div className="toast-stack">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast toast-${t.severity}`}
            onClick={() => setSelectedId(t.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setSelectedId(t.id);
            }}
          >
            <div className="toast-title">{t.title}</div>
            <div className="toast-msg">{t.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
