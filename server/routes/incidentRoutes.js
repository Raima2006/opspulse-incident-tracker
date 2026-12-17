const express = require('express');
const router = express.Router();
const {
  getIncidents,
  getStats,
  createIncident,
  updateIncidentStatus,
  toggleRunbookStep,
  deleteIncident
} = require('../controllers/incidentController');

router.get('/stats', getStats);
router.get('/', getIncidents);
router.post('/', createIncident);
router.patch('/:id/status', updateIncidentStatus);
router.patch('/:id/step', toggleRunbookStep);
router.delete('/:id', deleteIncident);

module.exports = router;