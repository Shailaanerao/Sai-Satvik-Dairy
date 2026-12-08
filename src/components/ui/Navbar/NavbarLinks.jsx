
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { label: "Home", href: "/home" },
  { label: "Products", href: "/products" },
  { label: "Our Promise", href: "/services" },
  { label: "About Us", href: "/about" },
  { label: "Subscription", href: "/subscription" },
  { label: "Contact", href: "/contact" },
];

export default function NavbarLinks() {
  const pathname = usePathname();

  const isLinkActive = (href) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="nav-links" aria-label="Main navigation">
      {navLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`nav-link ${
            isLinkActive(link.href) ? "active" : ""
          }`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
