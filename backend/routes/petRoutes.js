const express = require('express');
const router = express.Router();
const {
  getAllPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
  getMyPets,
  getBreeds
} = require('../controllers/petController');
const { protect, optionalAuth, authorizeRoles } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAllPets);
router.get('/meta/breeds', getBreeds);

// Shelter routes (RBAC)
router.get('/shelter/mine', protect, authorizeRoles('shelter', 'admin'), getMyPets);

// Single pet route with optional authentication
router.get('/:id', optionalAuth, getPetById);

// Protected routes (Shelter & Admin)
router.post('/', protect, authorizeRoles('shelter', 'admin'), createPet);
router.put('/:id', protect, authorizeRoles('shelter', 'admin'), updatePet);
router.delete('/:id', protect, authorizeRoles('shelter', 'admin'), deletePet);

module.exports = router;
