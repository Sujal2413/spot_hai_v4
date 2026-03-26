import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true
    },
    lotId: {
      type: String,
      required: true,
      index: true
    },
    label: {
      type: String,
      required: true
    },
    floor: {
      type: Number,
      required: true
    },
    row: {
      type: Number,
      required: true
    },
    col: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['available', 'soft_locked', 'occupied', 'maintenance'],
      default: 'available',
      index: true
    },
    size_category: {
      type: String,
      enum: ['bike', 'car', 'suv', 'van'],
      required: true
    },
    soft_lock_expires: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Slot = mongoose.models.Slot || mongoose.model('Slot', slotSchema);

export default Slot;
