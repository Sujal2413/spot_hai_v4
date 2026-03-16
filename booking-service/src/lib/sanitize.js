export function sanitizeAlternativeSlot(slot) {
  return {
    id: slot._id,
    lotId: slot.lotId,
    label: slot.label,
    floor: slot.floor,
    status: slot.status,
    sizeCategory: slot.size_category,
    softLockExpires: slot.soft_lock_expires
      ? new Date(slot.soft_lock_expires).toISOString()
      : null
  };
}

export function sanitizeBooking(booking, slot) {
  return {
    id: booking._id.toString(),
    lotId: booking.lotId,
    slotId: booking.slotId,
    slotLabel: booking.slotLabel || slot?.label || '',
    status: booking.status,
    vehicleType: booking.vehicleType,
    softLockExpires: booking.soft_lock_expires.toISOString(),
    createdAt: booking.createdAt.toISOString()
  };
}
