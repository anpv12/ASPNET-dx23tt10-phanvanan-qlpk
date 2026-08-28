export default function FooterQuickLinks({ links }) {
  return (
    <div>
      <h3>Liên kết nhanh</h3>
      {links.map((link) => (
        <a key={link.href} href={link.href}>
          {link.label}
        </a>
      ))}
    </div>
  );
}
