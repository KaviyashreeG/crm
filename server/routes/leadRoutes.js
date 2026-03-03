const express = require('express');
const router = express.Router();
const { createLead, getLeads, updateLeadStatus, addInteraction } = require('../controllers/leadController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, getLeads);
router.post('/', auth, authorize(['Admin', 'Sales Manager']), createLead);
router.patch('/:id/status', auth, authorize(['Admin', 'Sales Manager']), updateLeadStatus);
router.post('/:id/interactions', auth, addInteraction);

module.exports = router;
