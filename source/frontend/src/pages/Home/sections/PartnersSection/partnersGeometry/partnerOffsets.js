export function getPartnerOffsets(count) {
  if (count >= 7) return [-3, -2, -1, 0, 1, 2, 3];
  if (count >= 5) return [-2, -1, 0, 1, 2];
  if (count === 4) return [-1, 0, 1, 2];
  if (count === 3) return [-1, 0, 1];
  if (count === 2) return [0, 1];
  return [0];
}
