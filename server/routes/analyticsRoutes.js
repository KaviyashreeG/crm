const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/analyticsController');
const { auth, authorize } = require('../middleware/auth');

router.get('/stats', auth, authorize(['Admin', 'Sales Manager']), getStats);

module.exports = router;
