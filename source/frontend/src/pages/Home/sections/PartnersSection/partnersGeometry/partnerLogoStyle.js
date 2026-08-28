import { getCurvePoint } from "./cubicCurve.js";

function getLogoScale(offset, distance) {
  if (offset === 0) return 1.2;
  if (distance === 1) return 1.05;
  if (distance === 2) return 0.92;
  return 0.82;
}

function getLogoOpacity(offset, distance) {
  if (offset === 0) return 1;
  if (distance === 1) return 0.92;
  if (distance === 2) return 0.8;
  return 0.65;
}

export function getPartnerLogoStyle(offset, position) {
  const distance = Math.abs(offset);
  const point = getCurvePoint(0.5 + offset * 0.105);

  return {
    "--scale": getLogoScale(offset, distance),
    "--logo-left": `${point.left}%`,
    "--logo-top": `${point.top}%`,
    "--logo-position": position,
    opacity: getLogoOpacity(offset, distance),
  };
}
