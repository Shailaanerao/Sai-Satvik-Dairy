"use client";

import NavbarCart from "./NavbarCart";
import NavbarProfile from "./NavbarProfile";
import "./NavbarActions.css";

export default function NavbarActions() {
  return (
    <div className="navbar-actions">
      <NavbarProfile />
      <NavbarCart />
    </div>
  );
}
