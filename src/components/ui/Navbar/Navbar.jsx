
"use client";

import { useState } from "react";

import Sidebar from "../Sidebar/Sidebar";
import NavbarBrand from "./NavbarBrand";
import NavbarSearch from "./NavbarSearch";
import NavbarActions from "./NavbarActions";
import NavbarCategoryBar from "./NavbarCategoryBar";

import "./Navbar.css";

export default function Navbar() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <>
      {/* STICKY MAIN NAVBAR + CATEGORY BAR */}
      <header className="navbar-container">

        {/* MAIN NAVBAR ROW */}
        <div className="navbar-main-row">

          {/* LEFT: MENU + BRAND */}
          <div className="navbar-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
            >
              <span />
              <span />
              <span />
            </button>

            <NavbarBrand />
          </div>

          {/* CENTER: SEARCH */}
          <NavbarSearch />

          {/* RIGHT: ACCOUNT + CART + ACTIONS */}
          <NavbarActions />

        </div>

        {/* CATEGORY BAR */}
        <NavbarCategoryBar />

      </header>

      {/* SIDEBAR */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />
    </>
  );
}
