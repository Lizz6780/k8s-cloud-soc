import { useMemo } from "react";

export default function TableFilters({ alerts, filters, setFilters }) {
  const severities = useMemo(() => {
    const set = new Set();
    alerts.forEach((a) => {
      if (a.severity) set.add(a.severity);
    });
    return ["All", ...Array.from(set).sort()];
  }, [alerts]);

  const stages = useMemo(() => {
    const set = new Set();
    alerts.forEach((a) => {
      if (a.stage) set.add(a.stage);
    });
    return ["All", ...Array.from(set).sort()];
  }, [alerts]);

  return (
    <div className="table-filters">
      <select
        value={filters.severity}
        onChange={(e) =>
          setFilters((f) => ({ ...f, severity: e.target.value }))
        }
      >
        {severities.map((s) => (
          <option key={s} value={s}>
            Severity: {s}
          </option>
        ))}
      </select>
      <select
        value={filters.stage}
        onChange={(e) => setFilters((f) => ({ ...f, stage: e.target.value }))}
      >
        {stages.map((s) => (
          <option key={s} value={s}>
            Stage: {s}
          </option>
        ))}
      </select>
      <input
        type="text"
        placeholder="Search rule / pod / namespace"
        value={filters.query}
        onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
      />
      <button
        type="button"
        className="filter-clear"
        onClick={() =>
          setFilters({ severity: "All", stage: "All", query: "" })
        }
      >
        Clear Filters
      </button>
    </div>
  );
}
