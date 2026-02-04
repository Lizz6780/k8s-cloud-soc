import { useEffect, useRef } from "react";

export default function LiveLog({ alerts, criticalOnly, onToggleCritical }) {
  const listRef = useRef(null);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [alerts]);

  if (!alerts || alerts.length === 0) {
    return (
      <div className="live-log">
        <h2>Live Alert Stream</h2>
        <div className="log-empty">Waiting for alerts...</div>
      </div>
    );
  }

  return (
    <div className="live-log">
      <div className="live-log-header">
        <h2>Live Alert Stream</h2>
        <button
          className="ghost-toggle"
          type="button"
          onClick={() => onToggleCritical?.(!criticalOnly)}
        >
          {criticalOnly ? "Showing: Critical" : "Showing: All"}
        </button>
      </div>
      <div className="log-list" ref={listRef}>
        {alerts.slice(0, 50).map((a) => (
          <div key={a.id} className="log-row">
            <div className="log-meta">
              <span className="log-time">{a.timestamp}</span>
              <span className={`log-sev log-sev-${String(a.severity || "notice").toLowerCase()}`}>
                {a.severity || "Notice"}
              </span>
              <span className="log-rule">{a.rule}</span>
            </div>
            <div className="log-msg">{a.raw || a.rule}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
