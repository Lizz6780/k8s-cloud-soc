export default function Filters({ alerts, setFiltered }) {
  const filterSeverity = (sev) => {
    setFiltered(
      sev === "ALL" ? alerts : alerts.filter(a => a.severity === sev)
    );
  };

  return (
    <div className="filters">
      <button onClick={() => filterSeverity("ALL")}>All</button>
      <button onClick={() => filterSeverity("Critical")}>Critical</button>
      <button onClick={() => filterSeverity("Warning")}>Warning</button>
      <button onClick={() => filterSeverity("Notice")}>Notice</button>
    </div>
  );
}
