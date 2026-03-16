const SIZE_HIERARCHY = ['bike', 'car', 'suv', 'van'];

export function getSizeAndLarger(vehicleType) {
  const normalizedType = SIZE_HIERARCHY.includes(vehicleType) ? vehicleType : 'car';
  return SIZE_HIERARCHY.slice(SIZE_HIERARCHY.indexOf(normalizedType));
}
