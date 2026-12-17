import { useState, useEffect } from 'react';
import { X, Trash2, CheckCircle2, Circle } from 'lucide-react';

export default function IncidentDetailDrawer({
  incident,
  onClose,
  onUpdateStatus,
  onToggleStep,
  onDelete
}) {
  const [rootCause, setRootCause] = useState(incident?.rootCause || '');
  const [error, setError] = useState('');

  useEffect(() => {
    setRootCause(incident?.rootCause || '');
    setError('');
  }, [incident]);

  if (!incident) return null;

  const handleStatusChange = async (nextStatus) => {
    setError('');
    try {
      await onUpdateStatus(incident._id, { status: nextStatus, rootCause });
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed.');
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className={`badge sev ${incident.severity.toLowerCase()}`}>{incident.severity}</span>
            <h3 style={{ marginTop: 6 }}>{incident.title}</h3>
            <small className="muted">Service: {incident.serviceName}</small>
          </div>
          <button onClick={onClose} className="icon-btn"><X size={20} /></button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="drawer-section">
          <h4>Status Workflow</h4>
          <div className="status-buttons">
            {['Open', 'Investigating', 'Resolved'].map((s) => (
              <button
                key={s}
                className={incident.status === s ? 'btn-status active' : 'btn-status'}
                onClick={() => handleStatusChange(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <label className="rc-label">
            Root Cause (required to resolve)
            <textarea
              rows={2}
              placeholder="Document what caused this outage before resolving..."
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
            />
          </label>
        </div>

        {incident.runbookId && (
          <div className="drawer-section">
            <h4>Attached Runbook: {incident.runbookId.title}</h4>
            <div className="runbook-steps">
              {incident.runbookId.steps.map((step) => {
                const done = incident.completedSteps?.includes(step.stepOrder);
                return (
                  <div
                    key={step.stepOrder}
                    className={`step-item ${done ? 'done' : ''}`}
                    onClick={() => onToggleStep(incident._id, step.stepOrder)}
                  >
                    {done ? <CheckCircle2 size={18} color="#10b981" /> : <Circle size={18} />}
                    <div>
                      <p>{step.stepOrder}. {step.instruction}</p>
                      {step.command && <code>{step.command}</code>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="drawer-section">
          <h4>Activity Timeline</h4>
          <ul className="timeline">
            {incident.timeline?.slice().reverse().map((item, idx) => (
              <li key={idx}>
                <span>{item.message}</span>
                <small>{new Date(item.timestamp).toLocaleString()}</small>
              </li>
            ))}
          </ul>
        </div>

        <button className="btn-danger" onClick={() => onDelete(incident._id)}>
          <Trash2 size={16} /> Delete Incident
        </button>
      </div>
    </div>
  );
}