export function riskColor(score) {
  if (score >= 85) return "#dc2626"; // red
  if (score >= 70) return "#f97316"; // orange
  if (score >= 40) return "#eab308"; // yellow
  return "#22c55e";                 // green
}
