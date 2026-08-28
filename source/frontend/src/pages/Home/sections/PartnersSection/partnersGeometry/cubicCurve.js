const CURVE_WIDTH = 1920;
const CURVE_HEIGHT = 720;

function cubic(p0, p1, p2, p3, u) {
  const mu = 1 - u;
  return mu * mu * mu * p0 + 3 * mu * mu * u * p1 + 3 * mu * u * u * p2 + u * u * u * p3;
}

function getSegmentPoint(clamped) {
  if (clamped <= 0.5) {
    const u = clamped / 0.5;
    return {
      x: cubic(0, 360, 600, 960, u),
      y: cubic(10, 25, 90, 90, u),
    };
  }

  const u = (clamped - 0.5) / 0.5;
  return {
    x: cubic(960, 1320, 1548, 1920, u),
    y: cubic(90, 90, 25, 10, u),
  };
}

export function getCurvePoint(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const { x, y } = getSegmentPoint(clamped);

  return {
    left: (x / CURVE_WIDTH) * 100,
    top: (y / CURVE_HEIGHT) * 100,
  };
}
