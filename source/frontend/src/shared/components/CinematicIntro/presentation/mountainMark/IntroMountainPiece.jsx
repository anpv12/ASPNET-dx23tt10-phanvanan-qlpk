export default function IntroMountainPiece({ piece }) {
  return (
    <g className={piece.className} mask={"url(#" + piece.maskId + ")"}>
      <path className={piece.fillClassName} d={piece.fillPath} />
      {piece.facetPath ? <path className={piece.facetClassName} d={piece.facetPath} /> : null}
    </g>
  );
}
