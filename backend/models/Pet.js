const mongoose = require('mongoose');

const petSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide the pet name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters']
    },
    species: {
      type: String,
      required: [true, 'Please specify the species (e.g. dog, cat, rabbit, bird, other)'],
      enum: {
        values: ['dog', 'cat', 'bird', 'rabbit', 'other'],
        message: '{VALUE} is not a supported species'
      },
      lowercase: true,
      trim: true
    },
    breed: {
      type: String,
      required: [true, 'Please specify the breed'],
      trim: true,
      maxlength: [60, 'Breed cannot exceed 60 characters']
    },
    age: {
      type: Number,
      required: [true, 'Please specify age in years (decimals allowed, e.g. 0.5 for 6 months)'],
      min: [0, 'Age cannot be negative'],
      max: [30, 'Age cannot exceed 30 years']
    },
    gender: {
      type: String,
      enum: {
        values: ['male', 'female', 'unknown'],
        message: '{VALUE} is not a valid gender'
      },
      default: 'unknown'
    },
    size: {
      type: String,
      enum: {
        values: ['small', 'medium', 'large', 'extra-large'],
        message: '{VALUE} is not a valid size'
      },
      default: 'medium'
    },
    vaccinationStatus: {
      type: String,
      required: [true, 'Please specify vaccination status'],
      enum: {
        values: ['fully vaccinated', 'partially vaccinated', 'not vaccinated', 'unknown'],
        message: '{VALUE} is not a valid vaccination status'
      },
      default: 'fully vaccinated'
    },
    photoUrl: {
      type: String,
      required: [true, 'Please provide a valid photo URL for the pet'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a description about the pet temperament and personality'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    healthNotes: {
      type: String,
      trim: true,
      default: 'Good health condition, checked by shelter veterinarian.'
    },
    status: {
      type: String,
      enum: {
        values: ['available', 'pending', 'adopted'],
        message: '{VALUE} is not a valid pet status'
      },
      default: 'available'
    },
    shelter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Pet must be associated with a shelter user']
    }
  },
  {
    timestamps: true
  }
);

// Indexes as per requirements
// 1. Compound index for fast search & filtering by species, breed, and age
petSchema.index({ species: 1, breed: 1, age: 1 });

// 2. Index for filtering by shelter and adoption status
petSchema.index({ shelter: 1, status: 1 });

// 3. Index for sorting available pets by creation date
petSchema.index({ status: 1, createdAt: -1 });

// 4. Text index for full-text search on name, breed, and description
petSchema.index({ name: 'text', breed: 'text', description: 'text' });

const Pet = mongoose.model('Pet', petSchema);

module.exports = Pet;
