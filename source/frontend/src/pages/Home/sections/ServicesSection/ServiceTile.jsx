export default function ServiceTile({ isOpen, onToggle, service }) {
  return (
    <article
      className={`service-tile ${service.className}${isOpen ? " is-open" : ""}`}
      style={{ "--img": `url('${service.image}')` }}
      onClick={onToggle}
    >
      <div className="tile-content">
        <span>{service.label}</span>
        <h3>{service.title}</h3>
        <p>{service.text}</p>
      </div>
      <div className="tile-hover">
        <h3>{service.title}</h3>
        <p>{service.hoverText}</p>
      </div>
    </article>
  );
}
