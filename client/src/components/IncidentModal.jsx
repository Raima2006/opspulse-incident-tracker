import { useState } from 'react';
import { X } from 'lucide-react';

export default function IncidentModal({ runbooks, onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '',
    serviceName: '',
    severity: 'SEV-3',
    description: '',
    runbookId: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.serviceName.trim()) {
      return setError('Title and Service Name are required.');
    }
    try {
      await onCreate(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create incident');
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>Log New Incident</h3>
          <button onClick={onClose} className="icon-btn"><X size={18} /></button>
        </div>
        {error && <div className="error-banner">{error}</div>}
        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Incident Title *
            <input
              type="text"
              placeholder="e.g. Payment API timeout"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label>
            Service Name *
            <input
              type="text"
              placeholder="e.g. payment-service"
              value={form.serviceName}
              onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
            />
          </label>
          <label>
            Severity
            <select
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              <option value="SEV-1">SEV-1 (Critical)</option>
              <option value="SEV-2">SEV-2 (High)</option>
              <option value="SEV-3">SEV-3 (Medium)</option>
              <option value="SEV-4">SEV-4 (Low)</option>
            </select>
          </label>
          <label>
            Attach Runbook
            <select
              value={form.runbookId}
              onChange={(e) => setForm({ ...form, runbookId: e.target.value })}
            >
              <option value="">-- None --</option>
              {runbooks.map((rb) => (
                <option key={rb._id} value={rb._id}>{rb.title} ({rb.category})</option>
              ))}
            </select>
          </label>
          <label>
            Description
            <textarea
              rows={3}
              placeholder="Observed impact and initial symptoms..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Incident</button>
          </div>
        </form>
      </div>
    </div>
  );
}