import { MOUNTAIN_PATHS } from "./data/mountainPaths.js";

const HEART_PLACEMENT = {
  scale: 0.62,
  translateX: 246.34,
  translateY: 131.54,
};

export default function IntroMountainHeart() {
  return (
    <g className="intro-mark-heart">
      <g transform={`translate(${HEART_PLACEMENT.translateX} ${HEART_PLACEMENT.translateY})`}>
        <g transform={`scale(${HEART_PLACEMENT.scale})`}>
          <path className="intro-mark-heart-path" d={MOUNTAIN_PATHS.heartFill} />
        </g>
      </g>
    </g>
  );
}
