const Application = require('../models/Application');
const Pet = require('../models/Pet');
const { AppError } = require('../middleware/errorMiddleware');

// @desc    Submit an adoption application
// @route   POST /api/applications
// @access  Private (Adopter)
const createApplication = async (req, res, next) => {
  try {
    const {
      petId,
      homeType,
      hasYard,
      hasOtherPets,
      otherPetsDetails,
      experienceWithPets,
      reasonForAdoption,
      contactPhone
    } = req.body;

    if (!petId) {
      return next(new AppError('Pet ID is required to apply for adoption', 400));
    }

    // Find the pet
    const pet = await Pet.findById(petId);
    if (!pet) {
      return next(new AppError('Pet not found', 404));
    }

    if (pet.status === 'adopted') {
      return next(new AppError('This pet has already been adopted and is no longer available.', 400));
    }

    // Check if user already submitted a pending application for this pet
    const existingApplication = await Application.findOne({
      adopter: req.user._id,
      pet: petId,
      status: 'pending'
    });

    if (existingApplication) {
      return next(
        new AppError('You already have a pending adoption application for this pet.', 400)
      );
    }

    const application = new Application({
      pet: pet._id,
      adopter: req.user._id,
      shelter: pet.shelter,
      homeType,
      hasYard: Boolean(hasYard),
      hasOtherPets: Boolean(hasOtherPets),
      otherPetsDetails: otherPetsDetails || '',
      experienceWithPets: experienceWithPets || '',
      reasonForAdoption,
      contactPhone,
      status: 'pending'
    });

    await application.save();

    // Optionally mark pet status as pending if shelter has an application
    if (pet.status === 'available') {
      pet.status = 'pending';
      await pet.save();
    }

    res.status(201).json({
      success: true,
      message: 'Adoption application submitted successfully! The shelter will review your application soon.',
      data: {
        application
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications submitted by logged-in adopter
// @route   GET /api/applications/my-applications
// @access  Private (Adopter)
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ adopter: req.user._id })
      .populate('pet', 'name species breed age photoUrl status')
      .populate('shelter', 'name shelterName email phone address')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: {
        applications
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applications received by a shelter
// @route   GET /api/applications/shelter-applications
// @access  Private (Shelter)
const getShelterApplications = async (req, res, next) => {
  try {
    const { status, petId } = req.query;
    const filter = { shelter: req.user._id };

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (petId) {
      filter.pet = petId;
    }

    const applications = await Application.find(filter)
      .populate('pet', 'name species breed age photoUrl status')
      .populate('adopter', 'name email phone address')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: {
        applications
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('pet')
      .populate('adopter', 'name email phone address')
      .populate('shelter', 'name shelterName email phone address');

    if (!application) {
      return next(new AppError('Application not found', 404));
    }

    // Authorization check: must be applicant, shelter owner, or admin
    const isAdopter = application.adopter._id.toString() === req.user._id.toString();
    const isShelter = application.shelter._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAdopter && !isShelter && !isAdmin) {
      return next(new AppError('You are not authorized to view this application', 403));
    }

    res.status(200).json({
      success: true,
      data: {
        application
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (Approve / Reject)
// @route   PUT /api/applications/:id/status
// @access  Private (Shelter, Admin)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, notesByShelter } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return next(new AppError('Invalid status. Must be approved, rejected, or pending', 400));
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return next(new AppError('Application not found', 404));
    }

    // Check ownership: must be the shelter for this application or admin
    if (application.shelter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('You are not authorized to update this application', 403));
    }

    application.status = status;
    if (notesByShelter !== undefined) {
      application.notesByShelter = notesByShelter;
    }
    application.decisionDate = new Date();

    await application.save();

    // If application approved, update pet status to 'adopted'
    if (status === 'approved') {
      await Pet.findByIdAndUpdate(application.pet, { status: 'adopted' });

      // Automatically reject other pending applications for the same pet
      await Application.updateMany(
        {
          _id: { $ne: application._id },
          pet: application.pet,
          status: 'pending'
        },
        {
          status: 'rejected',
          decisionDate: new Date(),
          notesByShelter: 'Another applicant was approved for this pet.'
        }
      );
    } else if (status === 'rejected') {
      // Check if there are other pending applications for this pet
      const otherPending = await Application.countDocuments({
        pet: application.pet,
        status: 'pending',
        _id: { $ne: application._id }
      });
      // If no other pending applications, revert pet status to 'available'
      if (otherPending === 0) {
        await Pet.findByIdAndUpdate(application.pet, { status: 'available' });
      }
    }

    const updatedApp = await Application.findById(application._id)
      .populate('pet', 'name species breed status photoUrl')
      .populate('adopter', 'name email phone');

    res.status(200).json({
      success: true,
      message: `Application ${status} successfully`,
      data: {
        application: updatedApp
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  getShelterApplications,
  getApplicationById,
  updateApplicationStatus
};
