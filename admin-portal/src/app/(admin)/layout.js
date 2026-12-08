
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  BarChart3,
  Boxes,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Tags,
  Users,
  X,
  Leaf,
  TicketPercent,
  Images,
  PanelBottom,
  ShoppingBag,
  Settings,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

const navigationGroups = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    type: "single",
  },
  {
    label: "Catalogue",
    icon: Boxes,
    type: "group",
    children: [
      { label: "Product List", href: "/products", icon: Boxes },
      { label: "Categories", href: "/categories", icon: Tags },
    ],
  },
  {
    label: "Sales",
    icon: ShoppingBag,
    type: "group",
    children: [
      { label: "Orders", href: "/orders", icon: ClipboardList },
      { label: "Customers", href: "/customers", icon: Users },
      { label: "Coupons", href: "/coupons", icon: TicketPercent },
    ],
  },
  {
    label: "Website Content",
    icon: Images,
    type: "group",
    children: [
      { label: "Carousel", href: "/carousel", icon: Images },
      { label: "Footer Management", href: "/footer", icon: PanelBottom },
    ],
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    type: "single",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    type: "single",
  },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [expandedGroups, setExpandedGroups] = useState({
    Catalogue: true,
    Sales: true,
    "Website Content": true,
  });

  useEffect(() => {
    let mounted = true;

    async function checkAdminAccess() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          router.replace("/login");
          return;
        }

        const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiBaseUrl) {
          throw new Error("NEXT_PUBLIC_API_URL is not configured.");
        }

        const response = await fetch(`${apiBaseUrl}/admin/check`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });

        let result;

        try {
          result = await response.json();
        } catch {
          throw new Error("Invalid response received from the backend.");
        }

        if (!response.ok || result.success === false) {
          await supabase.auth.signOut();
          router.replace("/login");
          return;
        }

        if (!mounted) return;

        setAdmin({
          email: session.user.email || "Administrator",
          id: session.user.id,
        });
      } catch (error) {
        console.error("Admin authentication error:", error);

        if (mounted) {
          await supabase.auth.signOut();
          router.replace("/login");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    checkAdminAccess();

    return () => {
      mounted = false;
    };
  }, [router]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    navigationGroups.forEach((group) => {
      if (
        group.type === "group" &&
        group.children.some(
          (item) =>
            pathname === item.href ||
            pathname.startsWith(`${item.href}/`)
        )
      ) {
        setExpandedGroups((previous) => ({
          ...previous,
          [group.label]: true,
        }));
      }
    });
  }, [pathname]);

  function toggleGroup(label) {
    setExpandedGroups((previous) => ({
      ...previous,
      [label]: !previous[label],
    }));
  }

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await supabase.auth.signOut();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <div
        className="admin-loading-screen"
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f7f8f5",
          color: "#244a32",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#eaf1e9",
            }}
          >
            <Leaf size={25} />
          </div>

          <div
            style={{
              width: "25px",
              height: "25px",
              border: "3px solid #dce7dc",
              borderTopColor: "#244a32",
              borderRadius: "50%",
            }}
          />

          <p
            style={{
              margin: 0,
              color: "#7b867e",
              fontSize: "13px",
              fontWeight: 500,
            }}
          >
            Preparing your workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        {/* BRAND */}
        <div className="sidebar-brand">
          <Link href="/dashboard" className="brand-link">
            <div className="brand-logo">
              <Leaf size={23} />
            </div>

            <div className="brand-text">
              <span className="brand-name">SAI SATVIK</span>
              <span className="brand-subtitle">
                DAIRY ADMINISTRATION
              </span>
            </div>
          </Link>

          <button
            type="button"
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="sidebar-navigation">
          <div className="sidebar-caption">
            BUSINESS MANAGEMENT
          </div>

          <div className="navigation-list">
            {navigationGroups.map((group) => {
              const GroupIcon = group.icon;

              if (group.type === "single") {
                const isActive =
                  pathname === group.href ||
                  pathname.startsWith(`${group.href}/`);

                return (
                  <Link
                    key={group.href}
                    href={group.href}
                    className={`nav-link ${
                      isActive ? "active" : ""
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <GroupIcon size={18} strokeWidth={1.9} />
                    <span>{group.label}</span>

                    {isActive && (
                      <span className="active-indicator" />
                    )}
                  </Link>
                );
              }

              const isExpanded = !!expandedGroups[group.label];

              const groupIsActive = group.children.some(
                (item) =>
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`)
              );

              return (
                <div
                  className={`nav-group ${
                    groupIsActive ? "group-active" : ""
                  }`}
                  key={group.label}
                >
                  <button
                    type="button"
                    className={`nav-group-button ${
                      groupIsActive ? "active" : ""
                    }`}
                    onClick={() => toggleGroup(group.label)}
                    aria-expanded={isExpanded}
                  >
                    <GroupIcon size={18} strokeWidth={1.9} />

                    <span>{group.label}</span>

                    <ChevronDown
                      size={15}
                      className={`group-chevron ${
                        isExpanded ? "expanded" : ""
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="nav-submenu">
                      {group.children.map((item) => {
                        const isActive =
                          pathname === item.href ||
                          pathname.startsWith(`${item.href}/`);

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`nav-sub-link ${
                              isActive ? "active" : ""
                            }`}
                            onClick={() => setSidebarOpen(false)}
                          >
                            <span className="submenu-dot" />
                            <span>{item.label}</span>

                            {isActive && (
                              <span className="active-indicator" />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* SIGN OUT */}
        <div className="sidebar-bottom">
          <button
            type="button"
            className="logout-link"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={18} strokeWidth={1.9} />
            <span>
              {loggingOut ? "Signing out..." : "Sign out"}
            </span>
          </button>
        </div>
      </aside>

      {/* MAIN PAGE */}
      <main className="admin-main">
        <header className="admin-mobile-header">
          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <span className="mobile-topbar-brand">
            SAI SATVIK
          </span>
        </header>

        <div className="admin-page-content">
          {children}
        </div>
      </main>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        .admin-layout {
          width: 100%;
          height: 100dvh;
          min-height: 100dvh;
          display: flex;
          overflow: hidden;
          background: #f7f8f5;
        }

        /* SIDEBAR */

        .admin-sidebar {
          width: 258px;
          min-width: 258px;
          flex: 0 0 258px;
          height: 100dvh;
          min-height: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          position: relative;
          z-index: 100;
          background: #ffffff;
          border-right: 1px solid #e8ece7;
        }

        /* BRAND */

        .sidebar-brand {
          height: 74px;
          min-height: 74px;
          flex: 0 0 74px;
          padding: 0 21px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #edf0ec;
        }

        .brand-link {
          display: flex;
          align-items: center;
          gap: 11px;
          color: inherit;
          text-decoration: none;
        }

        .brand-logo {
          width: 38px;
          height: 38px;
          flex: 0 0 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: #eaf1e9;
          color: #244a32;
        }

        .brand-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .brand-name {
          color: #244a32;
          font-size: 14px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .brand-subtitle {
          color: #8a948c;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .sidebar-close {
          display: none;
        }

        /* NAVIGATION */

        .sidebar-navigation {
          min-height: 0;
          flex: 1 1 auto;
          padding: 17px 13px 12px;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-width: thin;
          scrollbar-color: #dce4da transparent;
        }

        .sidebar-navigation::-webkit-scrollbar {
          width: 5px;
        }

        .sidebar-navigation::-webkit-scrollbar-thumb {
          background: #dce4da;
          border-radius: 10px;
        }

        .sidebar-navigation::-webkit-scrollbar-track {
          background: transparent;
        }

        .sidebar-caption {
          margin: 0 0 8px 9px;
          color: #a0a9a1;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .navigation-list {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .nav-link,
        .nav-group-button {
          width: 100%;
          min-height: 38px;
          display: flex;
          align-items: center;
          gap: 11px;
          position: relative;
          padding: 0 12px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #69756c;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          text-align: left;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.18s ease, color 0.18s ease;
        }

        .nav-link:hover,
        .nav-group-button:hover {
          background: #f4f7f2;
          color: #244a32;
        }

        .nav-link.active,
        .nav-group-button.active {
          background: #eaf1e9;
          color: #244a32;
          font-weight: 700;
        }

        .active-indicator {
          position: absolute;
          top: 8px;
          right: 0;
          bottom: 8px;
          width: 3px;
          border-radius: 5px 0 0 5px;
          background: #315b35;
        }

        /* EXPANDABLE GROUPS */

        .nav-group {
          width: 100%;
        }

        .nav-group-button {
          justify-content: flex-start;
        }

        .nav-group-button > span:first-of-type {
          flex: 1;
        }

        .group-chevron {
          margin-left: auto;
          color: #9aa49b;
          transition: transform 0.2s ease;
        }

        .group-chevron.expanded {
          transform: rotate(180deg);
        }

        .nav-submenu {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 1px;
          margin: 2px 0 5px 20px;
          padding: 2px 0 2px 14px;
          border-left: 1px solid #e5ebe3;
        }

        .nav-sub-link {
          min-height: 32px;
          display: flex;
          align-items: center;
          gap: 9px;
          position: relative;
          padding: 0 10px;
          border-radius: 7px;
          color: #7b867e;
          font-size: 12px;
          font-weight: 500;
          text-decoration: none;
          transition: background 0.18s ease, color 0.18s ease;
        }

        .nav-sub-link:hover {
          background: #f5f7f3;
          color: #244a32;
        }

        .nav-sub-link.active {
          background: #f0f5ed;
          color: #244a32;
          font-weight: 700;
        }

        .submenu-dot {
          width: 5px;
          height: 5px;
          flex: 0 0 5px;
          border-radius: 50%;
          background: #c3cdc1;
        }

        .nav-sub-link.active .submenu-dot {
          background: #315b35;
        }

        /* SIGN OUT */

        .sidebar-bottom {
          min-height: 59px;
          flex: 0 0 59px;
          display: flex;
          align-items: center;
          padding: 8px 14px;
          border-top: 1px solid #edf0ec;
          background: #ffffff;
        }

        .logout-link {
          width: 100%;
          min-height: 38px;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 12px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #945d55;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          transition: background 0.18s ease;
        }

        .logout-link:hover {
          background: #fbf0ee;
          color: #a34337;
        }

        .logout-link:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* MAIN CONTENT */

        .admin-main {
          min-width: 0;
          min-height: 0;
          flex: 1 1 auto;
          height: 100dvh;
          display: flex;
          flex-direction: column;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
        }

        .admin-page-content {
          width: 100%;
          max-width: 1800px;
          min-width: 0;
          flex: 1 0 auto;
          margin: 0 auto;
          padding: 30px 34px 45px;
        }

        /* MOBILE HEADER */

        .admin-mobile-header {
          display: none;
        }

        .mobile-menu-button {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e8ece7;
          border-radius: 9px;
          background: #ffffff;
          color: #244a32;
          cursor: pointer;
        }

        .mobile-topbar-brand {
          color: #244a32;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .sidebar-overlay {
          display: none;
        }

        /* TABLET */

        @media (max-width: 900px) {
          .admin-sidebar {
            width: 235px;
            min-width: 235px;
            flex-basis: 235px;
          }

          .admin-page-content {
            padding: 25px 22px 35px;
          }
        }

        /* MOBILE */

        @media (max-width: 700px) {
          .admin-sidebar {
            width: 270px;
            min-width: 270px;
            flex-basis: 270px;
            position: fixed;
            inset: 0 auto 0 0;
            height: 100dvh;
            transform: translateX(-100%);
            transition: transform 0.25s ease;
            box-shadow: none;
          }

          .admin-sidebar.sidebar-open {
            transform: translateX(0);
            box-shadow: 15px 0 45px rgba(20, 40, 25, 0.12);
          }

          .sidebar-close {
            width: 34px;
            height: 34px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 0;
            border-radius: 8px;
            background: transparent;
            color: #526056;
            cursor: pointer;
          }

          .sidebar-overlay {
            position: fixed;
            inset: 0;
            z-index: 99;
            display: block;
            border: 0;
            background: rgba(19, 34, 23, 0.35);
          }

          .admin-mobile-header {
            min-height: 62px;
            flex: 0 0 62px;
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 0 18px;
            border-bottom: 1px solid #e8ece7;
            background: #ffffff;
          }

          .admin-page-content {
            padding: 21px 15px 30px;
          }
        }

        @media (max-width: 380px) {
          .admin-page-content {
            padding-right: 11px;
            padding-left: 11px;
          }
        }
      `}</style>
    </div>
  );
}
