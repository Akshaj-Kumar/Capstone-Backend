const Favourite = require('../models/Favourite');
const Pet = require('../models/Pet');
const { AppError } = require('../middleware/errorMiddleware');

// @desc    Add a pet to favourites
// @route   POST /api/favourites/:petId
// @access  Private (Adopter)
const addFavourite = async (req, res, next) => {
  try {
    const { petId } = req.params;

    const pet = await Pet.findById(petId);
    if (!pet) {
      return next(new AppError('Pet not found', 404));
    }

    // Check if already in favourites
    const existing = await Favourite.findOne({
      user: req.user._id,
      pet: petId
    });

    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Pet is already in your favourites',
        data: { favourite: existing }
      });
    }

    const favourite = new Favourite({
      user: req.user._id,
      pet: petId
    });

    await favourite.save();

    res.status(201).json({
      success: true,
      message: 'Added to your favourites',
      data: {
        favourite
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a pet from favourites
// @route   DELETE /api/favourites/:petId
// @access  Private (Adopter)
const removeFavourite = async (req, res, next) => {
  try {
    const { petId } = req.params;

    const result = await Favourite.findOneAndDelete({
      user: req.user._id,
      pet: petId
    });

    if (!result) {
      return next(new AppError('Pet was not in your favourites', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Removed from favourites'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's favourite pets
// @route   GET /api/favourites
// @access  Private (Adopter)
const getFavourites = async (req, res, next) => {
  try {
    const favourites = await Favourite.find({ user: req.user._id })
      .populate({
        path: 'pet',
        populate: {
          path: 'shelter',
          select: 'name shelterName email phone address'
        }
      })
      .sort({ createdAt: -1 });

    // Filter out any favourite where pet might have been deleted
    const validFavourites = favourites.filter((fav) => fav.pet !== null);

    res.status(200).json({
      success: true,
      count: validFavourites.length,
      data: {
        favourites: validFavourites
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if a pet is in user's favourites
// @route   GET /api/favourites/check/:petId
// @access  Private (Adopter)
const checkFavourite = async (req, res, next) => {
  try {
    const { petId } = req.params;
    const fav = await Favourite.findOne({
      user: req.user._id,
      pet: petId
    });

    res.status(200).json({
      success: true,
      isFavourite: !!fav
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addFavourite,
  removeFavourite,
  getFavourites,
  checkFavourite
};
