export default function FaqItem({ faq, isOpen, onOpen }) {
  return (
    <article className={`faq-item${isOpen ? " is-open" : ""}`}>
      <button type="button" aria-expanded={isOpen} onClick={onOpen}>
        {faq.q}
        <span className="faq-icon"></span>
      </button>
      <div className="faq-answer">
        <p>{faq.a}</p>
      </div>
    </article>
  );
}
