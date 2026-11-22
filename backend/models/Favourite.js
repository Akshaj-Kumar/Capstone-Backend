const mongoose = require('mongoose');

const favouriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Favourite must be linked to a user']
    },
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: [true, 'Favourite must be linked to a pet']
    }
  },
  {
    timestamps: true
  }
);

// Compound unique index ensuring a user can only favorite a pet once
favouriteSchema.index({ user: 1, pet: 1 }, { unique: true });

const Favourite = mongoose.model('Favourite', favouriteSchema);

module.exports = Favourite;
