const express = require('express');
const router = express.Router();
const { getLeads, getLeadById, getAnalytics, seedLeads } = require('../controllers/leadController');

router.get('/', getLeads);
router.get('/analytics', getAnalytics); 
router.get('/:id', getLeadById);
router.post('/seed', seedLeads);

module.exports = router;