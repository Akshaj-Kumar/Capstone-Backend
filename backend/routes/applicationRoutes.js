const express = require('express');
const router = express.Router();
const {
  createApplication,
  getMyApplications,
  getShelterApplications,
  getApplicationById,
  updateApplicationStatus
} = require('../controllers/applicationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Adopter routes
router.post('/', protect, authorizeRoles('adopter'), createApplication);
router.get('/my-applications', protect, authorizeRoles('adopter'), getMyApplications);

// Shelter routes
router.get(
  '/shelter-applications',
  protect,
  authorizeRoles('shelter', 'admin'),
  getShelterApplications
);

// Single application
router.get('/:id', protect, getApplicationById);

// Update status (Approve / Reject)
router.put(
  '/:id/status',
  protect,
  authorizeRoles('shelter', 'admin'),
  updateApplicationStatus
);

module.exports = router;
