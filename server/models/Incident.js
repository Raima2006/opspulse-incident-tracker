const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema({
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Incident title is required'], trim: true },
  serviceName: { type: String, required: [true, 'Service name is required'], trim: true },
  severity: {
    type: String,
    enum: ['SEV-1', 'SEV-2', 'SEV-3', 'SEV-4'],
    default: 'SEV-3'
  },
  status: {
    type: String,
    enum: ['Open', 'Investigating', 'Resolved'],
    default: 'Open'
  },
  description: { type: String, default: '' },
  rootCause: { type: String, default: '' },
  runbookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Runbook', default: null },
  completedSteps: [{ type: Number }],
  timeline: [timelineSchema],
  resolvedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Incident', incidentSchema);