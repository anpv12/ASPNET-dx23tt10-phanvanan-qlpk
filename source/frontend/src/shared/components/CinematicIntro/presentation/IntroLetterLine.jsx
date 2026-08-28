function renderLetter(char, index) {
  const displayChar = char === " " ? "\u00a0" : char;

  return (
    <span className="cinematic-intro-letter" key={`${char}-${index}`} style={{ "--letter-index": index }}>
      {displayChar}
    </span>
  );
}

export default function IntroLetterLine({ className, text }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from(text).map(renderLetter)}
    </span>
  );
}
