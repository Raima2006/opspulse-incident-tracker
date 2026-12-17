import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Activity } from 'lucide-react';
import {
  fetchIncidents,
  fetchStats,
  fetchRunbooks,
  createIncident,
  updateStatus,
  toggleStep,
  deleteIncident
} from './api';
import StatsBar from './components/StatsBar';
import IncidentModal from './components/IncidentModal';
import IncidentDetailDrawer from './components/IncidentDetailDrawer';
import './App.css';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({});
  const [runbooks, setRunbooks] = useState([]);
  const [filters, setFilters] = useState({ status: 'All', severity: 'All', search: '' });
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);

  const loadData = useCallback(async () => {
    const [incRes, statsRes, rbRes] = await Promise.all([
      fetchIncidents(filters),
      fetchStats(),
      fetchRunbooks()
    ]);
    setIncidents(incRes.data);
    setStats(statsRes.data);
    setRunbooks(rbRes.data);
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (form) => {
    await createIncident(form);
    await loadData();
  };

  const handleUpdateStatus = async (id, payload) => {
    const res = await updateStatus(id, payload);
    setSelected(res.data);
    await loadData();
  };

  const handleToggleStep = async (id, stepOrder) => {
    const res = await toggleStep(id, stepOrder);
    setSelected(res.data);
    await loadData();
  };

  const handleDelete = async (id) => {
    await deleteIncident(id);
    setSelected(null);
    await loadData();
  };

  return (
    <div className="container">
      <header className="topbar">
        <div className="brand">
          <Activity size={24} color="#38bdf8" />
          <h1>OpsPulse <span>Incident & Runbook Tracker</span></h1>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Log Incident
        </button>
      </header>

      <StatsBar stats={stats} />

      <div className="filters-bar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by title or service..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Resolved">Resolved</option>
        </select>
        <select
          value={filters.severity}
          onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
        >
          <option value="All">All Severities</option>
          <option value="SEV-1">SEV-1</option>
          <option value="SEV-2">SEV-2</option>
          <option value="SEV-3">SEV-3</option>
          <option value="SEV-4">SEV-4</option>
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Severity</th>
              <th>Incident</th>
              <th>Service</th>
              <th>Status</th>
              <th>Runbook</th>
            </tr>
          </thead>
          <tbody>
            {incidents.length === 0 ? (
              <tr><td colSpan="5" className="empty">No incidents match your filters.</td></tr>
            ) : (
              incidents.map((inc) => (
                <tr key={inc._id} onClick={() => setSelected(inc)}>
                  <td><span className={`badge sev ${inc.severity.toLowerCase()}`}>{inc.severity}</span></td>
                  <td className="title-cell">{inc.title}</td>
                  <td><code>{inc.serviceName}</code></td>
                  <td><span className={`badge status ${inc.status.toLowerCase()}`}>{inc.status}</span></td>
                  <td>{inc.runbookId ? inc.runbookId.title : '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <IncidentModal
          runbooks={runbooks}
          onClose={() => setShowModal(false)}
          onCreate={handleCreate}
        />
      )}

      {selected && (
        <IncidentDetailDrawer
          incident={selected}
          onClose={() => setSelected(null)}
          onUpdateStatus={handleUpdateStatus}
          onToggleStep={handleToggleStep}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}