const Pet = require('../models/Pet');
const Application = require('../models/Application');
const Favourite = require('../models/Favourite');
const { AppError } = require('../middleware/errorMiddleware');

// @desc    Get all pets with filtering, searching, sorting & pagination
// @route   GET /api/pets
// @access  Public
const getAllPets = async (req, res, next) => {
  try {
    const {
      species,
      breed,
      minAge,
      maxAge,
      gender,
      size,
      vaccinationStatus,
      status,
      search,
      shelterId,
      sortBy,
      page = 1,
      limit = 9
    } = req.query;

    const query = {};

    // Filter by status (default to 'available' for general public browsing if not explicitly requested)
    if (status) {
      if (status !== 'all') {
        query.status = status;
      }
    } else {
      // Default to showing only available pets for public adopters
      query.status = 'available';
    }

    // Filter by species
    if (species && species !== 'all') {
      query.species = species.toLowerCase();
    }

    // Filter by breed (case-insensitive regex)
    if (breed && breed.trim() !== '' && breed !== 'all') {
      query.breed = { $regex: breed.trim(), $options: 'i' };
    }

    // Filter by age range
    if (minAge !== undefined || maxAge !== undefined) {
      query.age = {};
      if (minAge !== undefined && minAge !== '') {
        const parsedMin = Number(minAge);
        if (Number.isNaN(parsedMin)) {
          return next(new AppError('minAge must be a valid number', 400));
        }
        query.age.$gte = parsedMin;
      }
      if (maxAge !== undefined && maxAge !== '') {
        const parsedMax = Number(maxAge);
        if (Number.isNaN(parsedMax)) {
          return next(new AppError('maxAge must be a valid number', 400));
        }
        query.age.$lte = parsedMax;
      }
      // If neither min nor max was set, remove age filter
      if (Object.keys(query.age).length === 0) {
        delete query.age;
      }
    }

    // Filter by gender
    if (gender && gender !== 'all') {
      query.gender = gender;
    }

    // Filter by size
    if (size && size !== 'all') {
      query.size = size;
    }

    // Filter by vaccination status
    if (vaccinationStatus && vaccinationStatus !== 'all') {
      query.vaccinationStatus = vaccinationStatus;
    }

    // Filter by shelter
    if (shelterId) {
      query.shelter = shelterId;
    }

    // Keyword Search across name, breed, description
    if (search && search.trim() !== '') {
      const searchTerm = search.trim();
      query.$or = [
        { name: { $regex: searchTerm, $options: 'i' } },
        { breed: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // default newest first
    if (sortBy === 'oldest') sortOptions = { createdAt: 1 };
    if (sortBy === 'ageAsc') sortOptions = { age: 1 };
    if (sortBy === 'ageDesc') sortOptions = { age: -1 };
    if (sortBy === 'nameAsc') sortOptions = { name: 1 };

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const totalPets = await Pet.countDocuments(query);
    const pets = await Pet.find(query)
      .populate('shelter', 'name shelterName email phone address')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    const totalPages = Math.ceil(totalPets / limitNum) || 1;

    res.status(200).json({
      success: true,
      count: pets.length,
      total: totalPets,
      totalPages,
      currentPage: pageNum,
      data: {
        pets
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single pet by ID
// @route   GET /api/pets/:id
// @access  Public
const getPetById = async (req, res, next) => {
  try {
    const pet = await Pet.findById(req.params.id).populate(
      'shelter',
      'name shelterName email phone address shelterBio'
    );

    if (!pet) {
      return next(new AppError('Pet listing not found', 404));
    }

    // If user is authenticated, check if they favourited or applied for this pet
    let isFavourited = false;
    let existingApplication = null;

    if (req.user) {
      const fav = await Favourite.findOne({ user: req.user._id, pet: pet._id });
      isFavourited = !!fav;

      if (req.user.role === 'adopter') {
        existingApplication = await Application.findOne({
          adopter: req.user._id,
          pet: pet._id
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        pet,
        isFavourited,
        existingApplication
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new pet listing
// @route   POST /api/pets
// @access  Private (Shelter, Admin)
const createPet = async (req, res, next) => {
  try {
    const {
      name,
      species,
      breed,
      age,
      gender,
      size,
      vaccinationStatus,
      photoUrl,
      description,
      healthNotes,
      status
    } = req.body;

    const pet = new Pet({
      name,
      species,
      breed,
      age: Number(age),
      gender: gender || 'unknown',
      size: size || 'medium',
      vaccinationStatus,
      photoUrl,
      description,
      healthNotes: healthNotes || 'Good health condition, checked by shelter veterinarian.',
      status: status || 'available',
      shelter: req.user._id
    });

    await pet.save();

    res.status(201).json({
      success: true,
      message: 'Pet listing created successfully',
      data: {
        pet
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing pet listing
// @route   PUT /api/pets/:id
// @access  Private (Shelter owner, Admin)
const updatePet = async (req, res, next) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return next(new AppError('Pet listing not found', 404));
    }

    // Check ownership: only the shelter that created the pet or an admin can update it
    if (pet.shelter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('You are not authorized to update this pet listing', 403));
    }

    const {
      name,
      species,
      breed,
      age,
      gender,
      size,
      vaccinationStatus,
      photoUrl,
      description,
      healthNotes,
      status
    } = req.body;

    if (name) pet.name = name;
    if (species) pet.species = species;
    if (breed) pet.breed = breed;
    if (age !== undefined) pet.age = Number(age);
    if (gender) pet.gender = gender;
    if (size) pet.size = size;
    if (vaccinationStatus) pet.vaccinationStatus = vaccinationStatus;
    if (photoUrl) pet.photoUrl = photoUrl;
    if (description) pet.description = description;
    if (healthNotes !== undefined) pet.healthNotes = healthNotes;
    if (status) pet.status = status;

    await pet.save();

    res.status(200).json({
      success: true,
      message: 'Pet listing updated successfully',
      data: {
        pet
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a pet listing
// @route   DELETE /api/pets/:id
// @access  Private (Shelter owner, Admin)
const deletePet = async (req, res, next) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return next(new AppError('Pet listing not found', 404));
    }

    // Check ownership
    if (pet.shelter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('You are not authorized to delete this pet listing', 403));
    }

    // Delete pet
    await Pet.findByIdAndDelete(pet._id);

    // Clean up favourites and applications referencing this pet
    await Promise.all([
      Favourite.deleteMany({ pet: pet._id }),
      Application.deleteMany({ pet: pet._id })
    ]);

    res.status(200).json({
      success: true,
      message: 'Pet listing deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all pets listed by the current shelter with application stats
// @route   GET /api/pets/shelter/mine
// @access  Private (Shelter)
const getMyPets = async (req, res, next) => {
  try {
    const pets = await Pet.find({ shelter: req.user._id }).sort({ createdAt: -1 });

    // Fetch application count per pet
    const petsWithAppCounts = await Promise.all(
      pets.map(async (pet) => {
        const appCount = await Application.countDocuments({ pet: pet._id });
        const pendingCount = await Application.countDocuments({ pet: pet._id, status: 'pending' });
        return {
          ...pet.toObject(),
          totalApplications: appCount,
          pendingApplications: pendingCount
        };
      })
    );

    res.status(200).json({
      success: true,
      count: petsWithAppCounts.length,
      data: {
        pets: petsWithAppCounts
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unique breeds by species
// @route   GET /api/pets/meta/breeds
// @access  Public
const getBreeds = async (req, res, next) => {
  try {
    const { species } = req.query;
    const match = species && species !== 'all' ? { species: species.toLowerCase() } : {};
    const breeds = await Pet.distinct('breed', match);
    res.status(200).json({
      success: true,
      data: {
        breeds: breeds.sort()
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
  getMyPets,
  getBreeds
};
