import { MOUNTAIN_PATHS } from "./mountainPaths.js";

export const MOUNTAIN_PIECES = [
  {
    key: "middle",
    className: "intro-mark-piece intro-mark-piece--middle",
    maskId: "introMarkCenterReveal",
    fillClassName: "intro-mark-fill intro-mark-fill--center",
    fillPath: MOUNTAIN_PATHS.centerFill,
  },
  {
    key: "left",
    className: "intro-mark-piece intro-mark-piece--left",
    maskId: "introMarkLeftReveal",
    fillClassName: "intro-mark-fill",
    fillPath: MOUNTAIN_PATHS.leftFill,
    facetClassName: "intro-mark-facet intro-mark-facet--left",
    facetPath: MOUNTAIN_PATHS.leftFacet,
  },
  {
    key: "right",
    className: "intro-mark-piece intro-mark-piece--right",
    maskId: "introMarkRightReveal",
    fillClassName: "intro-mark-fill",
    fillPath: MOUNTAIN_PATHS.rightFill,
    facetClassName: "intro-mark-facet intro-mark-facet--right",
    facetPath: MOUNTAIN_PATHS.rightFacet,
  },
];

export const MOUNTAIN_GROUND_LINES = [
  { key: "left", className: "intro-mark-ground intro-mark-ground--left", path: MOUNTAIN_PATHS.groundLeft },
  { key: "right", className: "intro-mark-ground intro-mark-ground--right", path: MOUNTAIN_PATHS.groundRight },
];
