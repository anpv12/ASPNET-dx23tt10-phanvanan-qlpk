import FaqItem from "./FaqItem.jsx";

export default function FaqAccordion({ faqs, openFaq, onOpenFaq }) {
  return (
    <div className="accordion" id="faqAccordion">
      {faqs.map((faq, index) => (
        <FaqItem faq={faq} isOpen={openFaq === index} onOpen={() => onOpenFaq(index)} key={faq.q} />
      ))}
    </div>
  );
}
