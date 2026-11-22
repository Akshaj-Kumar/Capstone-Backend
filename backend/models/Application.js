const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: [true, 'Application must be for a specific pet']
    },
    adopter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Application must be linked to an adopter']
    },
    shelter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Application must be linked to a shelter']
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'rejected'],
        message: '{VALUE} is not a valid application status'
      },
      default: 'pending'
    },
    homeType: {
      type: String,
      required: [true, 'Please specify your residence type'],
      enum: ['house', 'apartment', 'condo', 'other']
    },
    hasYard: {
      type: Boolean,
      default: false
    },
    hasOtherPets: {
      type: Boolean,
      default: false
    },
    otherPetsDetails: {
      type: String,
      trim: true,
      default: ''
    },
    experienceWithPets: {
      type: String,
      trim: true,
      default: ''
    },
    reasonForAdoption: {
      type: String,
      required: [true, 'Please provide reason for adopting this pet'],
      trim: true,
      minlength: [10, 'Reason must be at least 10 characters long']
    },
    contactPhone: {
      type: String,
      required: [true, 'Please provide a valid contact phone number'],
      trim: true
    },
    notesByShelter: {
      type: String,
      trim: true,
      default: ''
    },
    decisionDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Indexes
// 1. Compound index for looking up an adopter's application for a specific pet
applicationSchema.index({ adopter: 1, pet: 1 });

// 2. Compound index for shelter dashboard queries and filtering applications by status
applicationSchema.index({ shelter: 1, status: 1 });

// 3. Index for adoptions per month aggregation queries
applicationSchema.index({ status: 1, updatedAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
