export default function StatsBar({ stats }) {
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <span>Total Incidents</span>
        <strong>{stats.total ?? 0}</strong>
      </div>
      <div className="stat-card open">
        <span>Open</span>
        <strong>{stats.openCount ?? 0}</strong>
      </div>
      <div className="stat-card investigating">
        <span>Investigating</span>
        <strong>{stats.investigatingCount ?? 0}</strong>
      </div>
      <div className="stat-card sev1">
        <span>Active SEV-1</span>
        <strong>{stats.sev1Open ?? 0}</strong>
      </div>
      <div className="stat-card">
        <span>Avg Resolution (MTTR)</span>
        <strong>{stats.avgResolutionMins ?? 0}m</strong>
      </div>
    </div>
  );
}