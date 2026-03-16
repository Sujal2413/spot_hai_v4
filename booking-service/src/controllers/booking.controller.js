import Booking from '../models/Booking.js';
import Slot from '../models/Slot.js';
import { sanitizeAlternativeSlot, sanitizeBooking } from '../lib/sanitize.js';
import { getSizeAndLarger } from '../lib/vehicleSizing.js';

function validateBookingRequest(body) {
  const requiredFields = [
    'lotId',
    'slotId',
    'userId',
    'vehicleType',
    'vehicleNumber',
    'startTime',
    'durationHours',
    'totalAmount'
  ];

  for (const field of requiredFields) {
    if (!body[field]) {
      return `Missing required field: ${field}`;
    }
  }

  return null;
}

export async function createBooking(req, res, next) {
  const validationError = validateBookingRequest(req.body);

  if (validationError) {
    return res.status(400).json({
      error: 'invalid_booking_request',
      message: validationError
    });
  }

  const softLockExpiry = new Date(Date.now() + 300000);
  let claimedSlot = null;

  try {
    claimedSlot = await Slot.findOneAndUpdate(
      { _id: req.body.slotId, lotId: req.body.lotId, status: 'available' },
      {
        $set: {
          status: 'soft_locked',
          soft_lock_expires: softLockExpiry
        }
      },
      { new: true }
    );

    if (!claimedSlot) {
      const alternatives = await Slot.find({
        lotId: req.body.lotId,
        status: 'available',
        size_category: { $in: getSizeAndLarger(req.body.vehicleType) }
      })
        .sort({ floor: 1, row: 1, col: 1 })
        .limit(3);

      return res.status(409).json({
        error: 'slot_taken',
        message: 'Someone just grabbed that slot. Here are 3 alternatives:',
        alternatives: alternatives.map(sanitizeAlternativeSlot)
      });
    }

    const booking = await Booking.create({
      lotId: req.body.lotId,
      slotId: claimedSlot._id,
      slotLabel: claimedSlot.label,
      userId: req.body.userId,
      vehicleType: req.body.vehicleType,
      vehicleNumber: req.body.vehicleNumber,
      start_time: new Date(req.body.startTime),
      duration_hours: Number(req.body.durationHours),
      total_amount: Number(req.body.totalAmount),
      status: 'confirmed',
      soft_lock_expires: softLockExpiry
    });

    return res.status(201).json(sanitizeBooking(booking, claimedSlot));
  } catch (error) {
    if (claimedSlot?._id) {
      await Slot.updateOne(
        { _id: claimedSlot._id, status: 'soft_locked' },
        {
          $set: {
            status: 'available',
            soft_lock_expires: null
          }
        }
      );
    }

    return next(error);
  }
}
