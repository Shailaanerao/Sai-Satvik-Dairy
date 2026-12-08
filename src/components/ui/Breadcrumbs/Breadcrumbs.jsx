
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import "./Breadcrumbs.css";

const routeNames = {
  home: "Home",
  products: "Products",
  categories: "Categories",
  cart: "Cart",
  checkout: "Checkout",
  address: "Address",
  add: "Add Address",
  edit: "Edit Address",
  payment: "Payment",
  profile: "My Account",
  orders: "My Orders",
  services: "Services",
  subscription: "Subscription",
  about: "About Us",
  contact: "Contact",
  "order-summary": "Order Summary",
  "order-confirmation": "Order Confirmation",
  "delivery-slot": "Delivery Slot",
};

function getBreadcrumbLabel(segment) {
  if (routeNames[segment]) {
    return routeNames[segment];
  }

  // Avoid displaying database IDs or UUIDs.
  if (
    /^\d+$/.test(segment) ||
    /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(segment)
  ) {
    return "Details";
  }

  return segment.length > 20
    ? "Details"
    : segment.replace(/-/g, " ");
}

export default function Breadcrumbs() {
  const pathname = usePathname();

  // Product details already has its own breadcrumb
  // containing the actual product name.
  const isProductDetailsPage =
    /^\/products\/[^/]+\/?$/.test(pathname);

  if (isProductDetailsPage) {
    return null;
  }

  const segments = pathname
    .split("/")
    .filter(Boolean);

  const crumbs = [
    {
      label: "Home",
      href: "/home",
    },
  ];

  let currentPath = "";

  segments.forEach((segment) => {
    currentPath += `/${segment}`;

    if (segment === "home") {
      return;
    }

    let decodedSegment = segment;

    try {
      decodedSegment = decodeURIComponent(segment);
    } catch {
      // Keep the original segment if decoding fails.
    }

    crumbs.push({
      label: getBreadcrumbLabel(decodedSegment),
      href: currentPath,
    });
  });

  return (
    <nav
      className="global-breadcrumb"
      aria-label="Breadcrumb"
    >
      {crumbs.map((crumb, index) => {
        const isCurrent = index === crumbs.length - 1;

        return (
          <span
            className="breadcrumb-item"
            key={`${crumb.href}-${index}`}
          >
            {index > 0 && (
              <span
                className="breadcrumb-separator"
                aria-hidden="true"
              >
                ›
              </span>
            )}

            {isCurrent ? (
              <span
                className="breadcrumb-current"
                aria-current="page"
              >
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href}>
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
