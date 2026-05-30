const mongoose = require('mongoose');

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Plan name is required'],
      unique: true,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    features: {
      type: [String],
      required: [true, 'Features are required'],
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: 1,
      comment: 'Duration in days',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    badge: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Plan', planSchema);
