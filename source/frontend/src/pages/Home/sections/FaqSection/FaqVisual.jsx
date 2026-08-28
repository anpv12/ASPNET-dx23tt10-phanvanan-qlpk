export default function FaqVisual({ imageAlt, imageSrc }) {
  return (
    <div className="faq-visual">
      <img src={imageSrc} alt={imageAlt} />
    </div>
  );
}
