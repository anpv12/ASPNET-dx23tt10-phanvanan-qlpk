export default function WhyImage({ imageAlt, imageSrc, overlayText, overlayTitle }) {
  return (
    <div className="why-image reveal">
      <img src={imageSrc} alt={imageAlt} />
      <article className="why-overlay">
        <h3>{overlayTitle}</h3>
        <p>{overlayText}</p>
      </article>
    </div>
  );
}
