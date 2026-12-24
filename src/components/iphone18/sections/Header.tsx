const links = [
  { href: "#camera", label: "Camera" },
  { href: "#chip", label: "Chip" },
  { href: "#battery", label: "Battery" },
  { href: "#water", label: "Water" },
  { href: "#finishes", label: "Finishes" },
  { href: "#specs", label: "Specs" },
];

export default function Header() {
  return (
    <header className="ip18-header">
      <a href="#hero" className="ip18-brand">iPhone 18 Pro</a>
      <nav aria-label="Page">
        {links.map(({ href, label }) => (
          <a key={href} href={href}>{label}</a>
        ))}
      </nav>
      <a href="#buy" className="ip18-cta">Pricing</a>
    </header>
  );
}
