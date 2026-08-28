export default function ExpertCard({ expert }) {
  return (
    <article>
      <div className={`expert-avatar ${expert.cropClass}`}>
        <img src={expert.image} alt={expert.name} />
      </div>
      <h3>{expert.name}</h3>
      <p className="expert-role">{expert.role}</p>
      <p>{expert.text}</p>
    </article>
  );
}
