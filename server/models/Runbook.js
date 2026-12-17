const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  stepOrder: { type: Number, required: true },
  instruction: { type: String, required: true },
  command: { type: String, default: '' }
});

const runbookSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Runbook title is required'], trim: true },
  category: {
    type: String,
    enum: ['Database', 'Networking', 'Compute', 'Auth', 'Storage'],
    required: true
  },
  steps: [stepSchema]
}, { timestamps: true });

module.exports = mongoose.model('Runbook', runbookSchema);