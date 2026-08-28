export default function HeaderNav({ links }) {
  return (
    <nav className="nav-links" aria-label="Điều hướng chính">
      {links.map((link) => (
        <a key={link.href} href={link.href}>
          {link.label}
        </a>
      ))}
    </nav>
  );
}
