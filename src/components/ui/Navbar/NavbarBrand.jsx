
import Image from "next/image";
import Link from "next/link";
import "./NavbarBrand.css";

export default function NavbarBrand() {
  return (
    <Link
      href="/home"
      className="navbar-brand"
      aria-label="Sai Satvik Dairy - Home"
    >
      {/* PREMIUM LOGO EMBLEM */}
      <span className="navbar-brand-emblem">
        <span
          className="navbar-brand-orbit"
          aria-hidden="true"
        />

        <span
          className="navbar-brand-inner-ring"
          aria-hidden="true"
        />

        <span
          className="navbar-brand-spark"
          aria-hidden="true"
        />

        <Image
          src="/logo.jpeg"
          alt="Sai Satvik Dairy"
          width={68}
          height={68}
          priority
          className="navbar-brand-logo"
        />
      </span>

      {/* BRAND WORDMARK */}
      <span className="navbar-brand-content">
        <span className="navbar-brand-heading">
          <span className="navbar-brand-name">
            SAI SATVIK
          </span>

          <span
            className="navbar-brand-ornament"
            aria-hidden="true"
          >
            <span className="navbar-brand-ornament-line" />
            <span className="navbar-brand-leaf" />
            <span className="navbar-brand-ornament-line" />
          </span>
        </span>

        <span className="navbar-brand-second">
          DAIRY PRODUCTS
        </span>

        <span className="navbar-brand-tagline">
          PURE <span>•</span> FRESH <span>•</span> NATURAL
        </span>
      </span>
    </Link>
  );
}
