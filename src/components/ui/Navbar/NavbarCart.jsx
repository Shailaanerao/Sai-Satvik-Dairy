
// // "use client";

// // import Link from "next/link";
// // import { useCart } from "@/app/context/CartContext";

// // export default function NavbarCart() {
// //   const { totalQuantity } = useCart();

// //   return (
// //     <Link
// //       href="/cart"
// //       className="navbar-cart"
// //       aria-label={`Shopping cart, ${totalQuantity} items`}
// //     >
// //       <svg
// //         width="23"
// //         height="23"
// //         viewBox="0 0 24 24"
// //         fill="none"
// //         stroke="currentColor"
// //         strokeWidth="1.8"
// //         strokeLinecap="round"
// //         strokeLinejoin="round"
// //         aria-hidden="true"
// //       >
// //         <circle cx="9" cy="21" r="1" />
// //         <circle cx="20" cy="21" r="1" />
// //         <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
// //       </svg>

// //       <span className="navbar-cart-label">Cart</span>

// //       {totalQuantity > 0 && (
// //         <span className="navbar-cart-count">
// //           {totalQuantity > 99 ? "99+" : totalQuantity}
// //         </span>
// //       )}
// //     </Link>
// //   );
// // }


// "use client";

// import Link from "next/link";
// import { useCart } from "@/app/context/CartContext";

// export default function NavbarCart() {
//   const { totalQuantity } = useCart();

//   return (
//     <Link
//       href="/cart"
//       className="navbar-action-item navbar-cart"
//       aria-label={`Shopping cart, ${totalQuantity} items`}
//     >
//       <span className="navbar-action-icon">
//         <svg
//           width="21"
//           height="21"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           aria-hidden="true"
//         >
//           <circle cx="9" cy="21" r="1" />
//           <circle cx="20" cy="21" r="1" />
//           <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
//         </svg>

//         {totalQuantity > 0 && (
//           <span className="navbar-cart-count">
//             {totalQuantity > 99 ? "99+" : totalQuantity}
//           </span>
//         )}
//       </span>

//       <span className="navbar-action-label">
//         Cart
//       </span>
//     </Link>
//   );
// }



"use client";

import Link from "next/link";
import { useCart } from "@/app/context/CartContext";

export default function NavbarCart() {
  const { totalQuantity } = useCart();

  return (
    <Link
      href="/cart"
      className="navbar-action-item navbar-cart"
      aria-label={`Shopping cart, ${totalQuantity} items`}
    >
      <span className="navbar-action-icon">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6" />
          <circle cx="10" cy="20" r="1.2" />
          <circle cx="19" cy="20" r="1.2" />
        </svg>

        {totalQuantity > 0 && (
          <span
            key={totalQuantity}
            className="navbar-cart-count"
          >
            {totalQuantity > 99 ? "99+" : totalQuantity}
          </span>
        )}
      </span>

      <span className="navbar-action-label">
        Cart
      </span>
    </Link>
  );
}
