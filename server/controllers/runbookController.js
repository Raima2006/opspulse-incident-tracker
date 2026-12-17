const Runbook = require('../models/Runbook');

exports.getRunbooks = async (req, res) => {
  try {
    const runbooks = await Runbook.find().sort({ createdAt: -1 });
    res.json(runbooks);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch runbooks', error: err.message });
  }
};

exports.createRunbook = async (req, res) => {
  try {
    const { title, category, steps } = req.body;
    if (!title || !category || !steps || !steps.length) {
      return res.status(400).json({ message: 'Title, category, and at least one step are required.' });
    }
    const runbook = await Runbook.create({ title, category, steps });
    res.status(201).json(runbook);
  } catch (err) {
    res.status(400).json({ message: 'Invalid runbook data', error: err.message });
  }
};