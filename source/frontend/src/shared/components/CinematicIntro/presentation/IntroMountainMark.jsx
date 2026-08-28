import IntroMountainDefs from "./mountainMark/IntroMountainDefs.jsx";
import IntroMountainGround from "./mountainMark/IntroMountainGround.jsx";
import IntroMountainHeart from "./mountainMark/IntroMountainHeart.jsx";
import IntroMountainPiece from "./mountainMark/IntroMountainPiece.jsx";
import { MOUNTAIN_GROUND_LINES, MOUNTAIN_PIECES } from "./mountainMark/data/mountainPieces.js";

export default function IntroMountainMark() {
  return (
    <svg className="cinematic-intro-mark" viewBox="0 0 1040 520" aria-hidden="true" fill="none" stroke="none">
      <IntroMountainDefs />
      {MOUNTAIN_PIECES.map((piece) => (
        <IntroMountainPiece key={piece.key} piece={piece} />
      ))}
      <IntroMountainHeart />
      {MOUNTAIN_GROUND_LINES.map((line) => (
        <IntroMountainGround key={line.key} line={line} />
      ))}
    </svg>
  );
}
