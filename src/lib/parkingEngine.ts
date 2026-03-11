import { CanvasElement, VehicleSlotType } from './types';

export const PARKING_STANDARDS = {
  car: { width: 2.5, height: 5 },
  bike: { width: 1.2, height: 2.5 },
  suv: { width: 3, height: 5.5 }
};

export const LANE_WIDTH = 6; // Standard driving lane width in meters

export function checkBoundaryOverflow(
slot: CanvasElement,
landWidth: number,
landHeight: number)
: boolean {
  // Account for rotation
  const isRotated = slot.rotation === 90 || slot.rotation === 270;
  const w = isRotated ? slot.height : slot.width;
  const h = isRotated ? slot.width : slot.height;

  return (
    slot.x < 0 ||
    slot.y < 0 ||
    slot.x + w > landWidth ||
    slot.y + h > landHeight);

}

export function checkCollision(
newSlot: CanvasElement,
existingSlots: CanvasElement[],
landWidth: number,
landHeight: number)
: {collides: boolean;reason: string;} {
  if (checkBoundaryOverflow(newSlot, landWidth, landHeight)) {
    return { collides: true, reason: 'Boundary overflow' };
  }

  const isNewRotated = newSlot.rotation === 90 || newSlot.rotation === 270;
  const newW = isNewRotated ? newSlot.height : newSlot.width;
  const newH = isNewRotated ? newSlot.width : newSlot.height;

  for (const slot of existingSlots) {
    if (slot.id === newSlot.id) continue;

    const isRotated = slot.rotation === 90 || slot.rotation === 270;
    const w = isRotated ? slot.height : slot.width;
    const h = isRotated ? slot.width : slot.height;

    // Simple AABB collision detection
    if (
    newSlot.x < slot.x + w &&
    newSlot.x + newW > slot.x &&
    newSlot.y < slot.y + h &&
    newSlot.y + newH > slot.y)
    {
      return { collides: true, reason: 'Overlaps with existing element' };
    }
  }

  return { collides: false, reason: '' };
}

export function generateSlotId(
floor: number,
index: number,
type: string)
: string {
  const prefix =
  type === 'car-slot' ?
  'C' :
  type === 'bike-slot' ?
  'B' :
  type === 'suv-slot' ?
  'S' :
  'E';
  return `F${floor}-${prefix}${index.toString().padStart(3, '0')}`;
}

export function calculateCapacity(landWidth: number, landHeight: number) {
  // Rough estimate: 40% of land for slots, 60% for lanes/infrastructure
  const usableArea = landWidth * landHeight * 0.4;
  return {
    cars: Math.floor(
      usableArea / (PARKING_STANDARDS.car.width * PARKING_STANDARDS.car.height)
    ),
    bikes: Math.floor(
      usableArea / (
      PARKING_STANDARDS.bike.width * PARKING_STANDARDS.bike.height)
    ),
    suvs: Math.floor(
      usableArea / (PARKING_STANDARDS.suv.width * PARKING_STANDARDS.suv.height)
    )
  };
}

export function calculateOptimalLayout(
landWidth: number,
landHeight: number,
mix: {car: number;bike: number;suv: number;},
floor: number)
: CanvasElement[] {
  const elements: CanvasElement[] = [];

  // Basic layout: Entry/Exit at bottom, central drive lane, slots on top and bottom
  elements.push({
    id: `F${floor}-ENTRY`,
    x: 1,
    y: landHeight - 3,
    width: 3,
    height: 3,
    type: 'entry',
    label: 'Entry',
    rotation: 0,
    floor
  });

  elements.push({
    id: `F${floor}-EXIT`,
    x: landWidth - 4,
    y: landHeight - 3,
    width: 3,
    height: 3,
    type: 'exit',
    label: 'Exit',
    rotation: 0,
    floor
  });

  const laneY = Math.floor(landHeight / 2) - LANE_WIDTH / 2;

  // Add central drive lane
  elements.push({
    id: `F${floor}-LANE-1`,
    x: 1,
    y: laneY,
    width: landWidth - 2,
    height: LANE_WIDTH,
    type: 'lane',
    label: 'Drive Lane',
    rotation: 0,
    floor
  });

  // Fill top row with cars
  let currentX = 1;
  let carIndex = 1;
  while (currentX + PARKING_STANDARDS.car.width <= landWidth - 1) {
    elements.push({
      id: generateSlotId(floor, carIndex++, 'car-slot'),
      x: currentX,
      y: laneY - PARKING_STANDARDS.car.height,
      width: PARKING_STANDARDS.car.width,
      height: PARKING_STANDARDS.car.height,
      type: 'car-slot',
      label: `C${carIndex}`,
      rotation: 0,
      floor,
      vehicleType: 'car'
    });
    currentX += PARKING_STANDARDS.car.width + 0.5; // 0.5m spacing
  }

  // Fill bottom row with bikes and SUVs
  currentX = 5; // Start after entry gate
  let bikeIndex = 1;
  while (currentX + PARKING_STANDARDS.bike.width <= landWidth / 2) {
    elements.push({
      id: generateSlotId(floor, bikeIndex++, 'bike-slot'),
      x: currentX,
      y: laneY + LANE_WIDTH,
      width: PARKING_STANDARDS.bike.width,
      height: PARKING_STANDARDS.bike.height,
      type: 'bike-slot',
      label: `B${bikeIndex}`,
      rotation: 0,
      floor,
      vehicleType: 'bike'
    });
    currentX += PARKING_STANDARDS.bike.width + 0.5;
  }

  let suvIndex = 1;
  while (currentX + PARKING_STANDARDS.suv.width <= landWidth - 5) {
    // Stop before exit gate
    elements.push({
      id: generateSlotId(floor, suvIndex++, 'suv-slot'),
      x: currentX,
      y: laneY + LANE_WIDTH,
      width: PARKING_STANDARDS.suv.width,
      height: PARKING_STANDARDS.suv.height,
      type: 'suv-slot',
      label: `S${suvIndex}`,
      rotation: 0,
      floor,
      vehicleType: 'suv'
    });
    currentX += PARKING_STANDARDS.suv.width + 0.5;
  }

  return elements;
}