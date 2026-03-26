import Slot from '../models/Slot.js';

const LOTS = [
  { id: 'loc-1', totalSlots: 120, floors: 3, availableSlots: 34 },
  { id: 'loc-2', totalSlots: 200, floors: 4, availableSlots: 78 },
  { id: 'loc-3', totalSlots: 80, floors: 2, availableSlots: 12 },
  { id: 'loc-4', totalSlots: 150, floors: 1, availableSlots: 56 },
  { id: 'loc-5', totalSlots: 60, floors: 2, availableSlots: 8 }
];

const SIZE_CATEGORIES = ['car', 'car', 'car', 'car', 'bike', 'suv', 'car', 'van'];

function buildSeedSlots() {
  const slots = [];

  for (const lot of LOTS) {
    const slotsPerFloor = Math.ceil(lot.totalSlots / lot.floors);
    const cols = 8;
    const rows = Math.ceil(slotsPerFloor / cols);
    let slotIndex = 0;

    for (let floor = 1; floor <= lot.floors; floor += 1) {
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          if (slotIndex >= lot.totalSlots) {
            break;
          }

          slots.push({
            _id: `${lot.id}-F${floor}-${row}-${col}`,
            lotId: lot.id,
            label: `F${floor}-${String.fromCharCode(65 + row)}${col + 1}`,
            floor,
            row,
            col,
            status: slotIndex < lot.availableSlots ? 'available' : 'occupied',
            size_category: SIZE_CATEGORIES[slotIndex % SIZE_CATEGORIES.length],
            soft_lock_expires: null
          });
          slotIndex += 1;
        }
      }
    }
  }

  return slots;
}

export async function ensureDemoSlots() {
  const existingCount = await Slot.countDocuments();

  if (existingCount > 0) {
    return;
  }

  await Slot.insertMany(buildSeedSlots(), { ordered: true });
}
