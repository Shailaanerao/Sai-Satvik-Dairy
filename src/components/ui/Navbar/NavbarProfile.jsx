
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import useAuth from "@/hooks/useAuth";
import NotificationDropdown from "../Notifications/NotificationDropdown";

const accountLinks = [
  { label: "Home", href: "/home" },
  { label: "Products", href: "/products" },
  { label: "Our Promise", href: "/home#our-promise" },
  { label: "About Us", href: "/about" },
  { label: "Subscription", href: "/subscription" },
  { label: "Contact", href: "/contact" },
];

export default function NavbarProfile() {
  const { user, loading } = useAuth();

  const [isOpen, setIsOpen] = useState(false);

  const pathname = usePathname();

  if (loading) {
    return (
      <div className="navbar-profile-loading">
        Loading...
      </div>
    );
  }

  const displayName =
    user?.firstName ||
    user?.first_name ||
    "My Account";

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <div className="navbar-account-dropdown">

      {/* ACCOUNT BUTTON */}

      <button
        type="button"
        className="navbar-profile"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="My Account menu"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span className="navbar-profile-icon">
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
          </svg>
        </span>

        <span className="navbar-profile-text">
          <strong>
            {user ? "My Account" : "Login / Register"}
          </strong>
        </span>
      </button>

      {/* ACCOUNT DROPDOWN */}

      {isOpen && (
        <div className="navbar-account-menu">

          {/* GREETING */}

          <div className="account-menu-heading">
            {user ? `Hello, ${displayName}` : "Welcome"}
          </div>

          {/* MY PROFILE */}

{user && (
  <>
    <Link
      href="/profile"
      className={`account-menu-link ${
        pathname === "/profile" ? "active" : ""
      }`}
      onClick={closeMenu}
    >
      My Profile
    </Link>

    <Link
      href="/orders"
      className={`account-menu-link ${
        pathname === "/orders" || pathname.startsWith("/orders/")
          ? "active"
          : ""
      }`}
      onClick={closeMenu}
    >
      Order History
    </Link>

    <div className="account-menu-divider" />
  </>
)}

          {/* LOGIN */}

          {!user && (
            <Link
              href="/login"
              className="account-menu-link"
              onClick={closeMenu}
            >
              Login / Register
            </Link>
          )}

          {/* NOTIFICATIONS */}

          <div className="account-menu-notifications">
            <NotificationDropdown />

            <span className="account-notification-label">
              Notifications
            </span>
          </div>

          <div className="account-menu-divider" />

          {/* NAVIGATION LINKS */}

          {accountLinks.map((link) => {
            const isActive =
              link.href === "/home#our-promise"
                ? pathname === "/home"
                : pathname === link.href ||
                  (link.href !== "/home" &&
                    pathname.startsWith(`${link.href}/`));

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`account-menu-link ${
                  isActive ? "active" : ""
                }`}
                onClick={closeMenu}
              >
                {link.label}
              </Link>
            );
          })}

        </div>
      )}
    </div>
  );
}
