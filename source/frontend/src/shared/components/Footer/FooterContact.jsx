export default function FooterContact({ contact }) {
  return (
    <div>
      <h3>Liên hệ</h3>
      <p>Địa chỉ: {contact.address}</p>
      <p>
        Hotline/Zalo: <a href={`tel:${contact.tel}`}>{contact.phone}</a>
      </p>
      <p>
        Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </p>
    </div>
  );
}
