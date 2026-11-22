const express = require('express');
const router = express.Router();
const { getShelterDashboardStats } = require('../controllers/shelterController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('shelter', 'admin'));

router.get('/dashboard/stats', getShelterDashboardStats);

module.exports = router;
