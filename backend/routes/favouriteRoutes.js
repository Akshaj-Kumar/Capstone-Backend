const express = require('express');
const router = express.Router();
const {
  addFavourite,
  removeFavourite,
  getFavourites,
  checkFavourite
} = require('../controllers/favouriteController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('adopter'));

router.get('/', getFavourites);
router.get('/check/:petId', checkFavourite);
router.post('/:petId', addFavourite);
router.delete('/:petId', removeFavourite);

module.exports = router;
