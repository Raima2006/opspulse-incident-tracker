const Incident = require('../models/Incident');

exports.getIncidents = async (req, res) => {
  try {
    const { status, severity, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (severity && severity !== 'All') filter.severity = severity;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { serviceName: { $regex: search, $options: 'i' } }
      ];
    }

    const incidents = await Incident.find(filter)
      .populate('runbookId')
      .sort({ createdAt: -1 });

    res.json(incidents);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching incidents', error: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const total = await Incident.countDocuments();
    const openCount = await Incident.countDocuments({ status: 'Open' });
    const investigatingCount = await Incident.countDocuments({ status: 'Investigating' });
    const sev1Open = await Incident.countDocuments({ severity: 'SEV-1', status: { $ne: 'Resolved' } });

    const resolved = await Incident.find({ status: 'Resolved', resolvedAt: { $ne: null } });
    let avgResolutionMins = 0;
    if (resolved.length > 0) {
      const totalMs = resolved.reduce((acc, inc) => acc + (new Date(inc.resolvedAt) - new Date(inc.createdAt)), 0);
      avgResolutionMins = Math.round(totalMs / resolved.length / 60000);
    }

    res.json({ total, openCount, investigatingCount, sev1Open, avgResolutionMins });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats', error: err.message });
  }
};

exports.createIncident = async (req, res) => {
  try {
    const { title, serviceName, severity, description, runbookId } = req.body;
    if (!title || !serviceName) {
      return res.status(400).json({ message: 'Title and service name are required.' });
    }

    const incident = await Incident.create({
      title,
      serviceName,
      severity: severity || 'SEV-3',
      description,
      runbookId: runbookId || null,
      timeline: [{ message: `Incident logged (${severity || 'SEV-3'}) on ${serviceName}` }]
    });

    const populated = await incident.populate('runbookId');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create incident', error: err.message });
  }
};

exports.updateIncidentStatus = async (req, res) => {
  try {
    const { status, rootCause } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });

    if (status === 'Resolved' && (!rootCause || !rootCause.trim())) {
      return res.status(400).json({
        message: 'A Root Cause description is required before resolving an incident.'
      });
    }

    incident.status = status;
    if (rootCause) incident.rootCause = rootCause.trim();

    if (status === 'Resolved') {
      incident.resolvedAt = new Date();
      incident.timeline.push({ message: `Status changed to Resolved. Root Cause documented.` });
    } else {
      incident.resolvedAt = null;
      incident.timeline.push({ message: `Status changed to ${status}` });
    }

    await incident.save();
    const populated = await incident.populate('runbookId');
    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update status', error: err.message });
  }
};

exports.toggleRunbookStep = async (req, res) => {
  try {
    const { stepOrder } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });

    const exists = incident.completedSteps.includes(stepOrder);
    if (exists) {
      incident.completedSteps = incident.completedSteps.filter((s) => s !== stepOrder);
      incident.timeline.push({ message: `Unchecked runbook step #${stepOrder}` });
    } else {
      incident.completedSteps.push(stepOrder);
      incident.timeline.push({ message: `Completed runbook step #${stepOrder}` });
    }

    await incident.save();
    const populated = await incident.populate('runbookId');
    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to toggle step', error: err.message });
  }
};

exports.deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    res.json({ message: 'Incident deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete incident', error: err.message });
  }
};