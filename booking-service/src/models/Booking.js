import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    lotId: {
      type: String,
      required: true,
      index: true
    },
    slotId: {
      type: String,
      ref: 'Slot',
      required: true
    },
    slotLabel: {
      type: String,
      required: true
    },
    userId: {
      type: String,
      required: true
    },
    vehicleType: {
      type: String,
      enum: ['bike', 'car', 'suv', 'van'],
      required: true
    },
    vehicleNumber: {
      type: String,
      required: true
    },
    start_time: {
      type: Date,
      required: true
    },
    duration_hours: {
      type: Number,
      required: true
    },
    total_amount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed'
    },
    soft_lock_expires: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Booking =
  mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

export default Booking;
