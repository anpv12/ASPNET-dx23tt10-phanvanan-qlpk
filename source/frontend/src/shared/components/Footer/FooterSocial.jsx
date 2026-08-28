export default function FooterSocial({ contact }) {
  return (
    <div>
      <h3>Theo dõi</h3>
      <a href={contact.facebookUrl} target="_blank" rel="noreferrer">
        Facebook
      </a>
      <a href={contact.zaloUrl} target="_blank" rel="noreferrer">
        Zalo
      </a>
      <a href={contact.mapsUrl} target="_blank" rel="noreferrer">
        Google Maps
      </a>
    </div>
  );
}
