const express = require('express');
const router = express.Router();
const { getRunbooks, createRunbook } = require('../controllers/runbookController');

router.get('/', getRunbooks);
router.post('/', createRunbook);

module.exports = router;