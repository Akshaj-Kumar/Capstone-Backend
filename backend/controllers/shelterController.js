const mongoose = require('mongoose');
const Pet = require('../models/Pet');
const Application = require('../models/Application');

// @desc    Get aggregated statistics for shelter dashboard
// @route   GET /api/shelter/dashboard/stats
// @access  Private (Shelter)
const getShelterDashboardStats = async (req, res, next) => {
  try {
    const shelterId = new mongoose.Types.ObjectId(req.user._id);

    // 1. Mandatory Aggregation Pipeline: Adoptions per Month
    const adoptionsPerMonth = await Application.aggregate([
      {
        $match: {
          shelter: shelterId,
          status: 'approved'
        }
      },
      {
        $project: {
          year: { $year: { $ifNull: ['$decisionDate', '$updatedAt'] } },
          month: { $month: { $ifNull: ['$decisionDate', '$updatedAt'] } }
        }
      },
      {
        $group: {
          _id: { year: '$year', month: '$month' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          adoptions: '$count'
        }
      }
    ]);

    // 2. Mandatory Aggregation Pipeline: Pets by Species
    const petsBySpecies = await Pet.aggregate([
      {
        $match: {
          shelter: shelterId
        }
      },
      {
        $group: {
          _id: '$species',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          species: '$_id',
          count: '$count'
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // 3. Aggregation Pipeline: Pets by Adoption Status
    const petsByStatus = await Pet.aggregate([
      {
        $match: {
          shelter: shelterId
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: '$count'
        }
      }
    ]);

    // 4. Aggregation Pipeline: Applications by Status
    const applicationsByStatus = await Application.aggregate([
      {
        $match: {
          shelter: shelterId
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: '$count'
        }
      }
    ]);

    // Summary counts
    const totalPets = await Pet.countDocuments({ shelter: shelterId });
    const availablePets = await Pet.countDocuments({ shelter: shelterId, status: 'available' });
    const adoptedPets = await Pet.countDocuments({ shelter: shelterId, status: 'adopted' });
    const pendingApplications = await Application.countDocuments({
      shelter: shelterId,
      status: 'pending'
    });
    const totalApplications = await Application.countDocuments({ shelter: shelterId });

    // Recent 5 applications
    const recentApplications = await Application.find({ shelter: shelterId })
      .populate('pet', 'name species breed photoUrl')
      .populate('adopter', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalPets,
          availablePets,
          adoptedPets,
          pendingApplications,
          totalApplications
        },
        adoptionsPerMonth,
        petsBySpecies,
        petsByStatus,
        applicationsByStatus,
        recentApplications
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getShelterDashboardStats
};
