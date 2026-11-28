const User = require('../models/User');
const Pet = require('../models/Pet');
const Application = require('../models/Application');
const Favourite = require('../models/Favourite');
const { AppError } = require('../middleware/errorMiddleware');

// @desc    Get all users with search and pagination
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (role && role !== 'all') {
      query.role = role;
    }

    if (search && search.trim() !== '') {
      const term = search.trim();
      query.$or = [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
        { shelterName: { $regex: term, $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const totalUsers = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      total: totalUsers,
      totalPages: Math.ceil(totalUsers / limitNum) || 1,
      currentPage: pageNum,
      data: {
        users
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role or status
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin)
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['adopter', 'shelter', 'admin'].includes(role)) {
      return next(new AppError('Invalid role specified', 400));
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Prevent removing admin role from oneself
    if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
      return next(new AppError('You cannot revoke admin privileges from your own account', 400));
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role updated to ${role} successfully`,
      data: {
        user
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    if (user._id.toString() === req.user._id.toString()) {
      return next(new AppError('You cannot delete your own admin account', 400));
    }

    await User.findByIdAndDelete(req.params.id);

    // Clean up associated records based on user role
    if (user.role === 'shelter') {
      const shelterPets = await Pet.find({ shelter: user._id }).select('_id');
      const shelterPetIds = shelterPets.map((p) => p._id);
      await Promise.all([
        Pet.deleteMany({ shelter: user._id }),
        Application.deleteMany({ shelter: user._id }),
        Favourite.deleteMany({ pet: { $in: shelterPetIds } })
      ]);
    } else {
      await Promise.all([
        Application.deleteMany({ adopter: user._id }),
        Favourite.deleteMany({ user: user._id })
      ]);
    }

    res.status(200).json({
      success: true,
      message: 'User and associated records deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system-wide platform statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const adoptersCount = await User.countDocuments({ role: 'adopter' });
    const sheltersCount = await User.countDocuments({ role: 'shelter' });
    const adminsCount = await User.countDocuments({ role: 'admin' });

    const totalPets = await Pet.countDocuments();
    const availablePets = await Pet.countDocuments({ status: 'available' });
    const adoptedPets = await Pet.countDocuments({ status: 'adopted' });

    const totalApplications = await Application.countDocuments();
    const approvedApplications = await Application.countDocuments({ status: 'approved' });
    const pendingApplications = await Application.countDocuments({ status: 'pending' });

    // Platform Species Distribution Aggregation
    const speciesDistribution = await Pet.aggregate([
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
      { $sort: { count: -1 } }
    ]);

    // Platform Monthly Adoptions Aggregation
    const monthlyAdoptions = await Application.aggregate([
      {
        $match: { status: 'approved' }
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
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          adoptions: '$count'
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalUsers,
          adoptersCount,
          sheltersCount,
          adminsCount,
          totalPets,
          availablePets,
          adoptedPets,
          totalApplications,
          approvedApplications,
          pendingApplications
        },
        speciesDistribution,
        monthlyAdoptions
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAdminStats
};
