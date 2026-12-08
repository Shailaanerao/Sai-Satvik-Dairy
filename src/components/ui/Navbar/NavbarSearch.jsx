// // "use client";

// // import { useState } from "react";
// // import { useRouter } from "next/navigation";
// // import "./NavbarSearch.css";

// // export default function NavbarSearch() {
// //   const router = useRouter();
// //   const [searchTerm, setSearchTerm] = useState("");

// //   const handleSearch = (event) => {
// //     event.preventDefault();

// //     const query = searchTerm.trim();

// //     router.push(
// //       query
// //         ? `/products?search=${encodeURIComponent(query)}`
// //         : "/products"
// //     );
// //   };

// //   return (
// //     <form
// //       className="navbar-search-wrapper"
// //       onSubmit={handleSearch}
// //       role="search"
// //     >
// //       <div className="search-container">
// //         <div className="search-bar">
// //           <svg
// //             className="search-leading-icon"
// //             width="20"
// //             height="20"
// //             viewBox="0 0 24 24"
// //             fill="none"
// //             stroke="currentColor"
// //             strokeWidth="2"
// //             strokeLinecap="round"
// //             strokeLinejoin="round"
// //             aria-hidden="true"
// //           >
// //             <circle cx="11" cy="11" r="8" />
// //             <line x1="21" y1="21" x2="16.65" y2="16.65" />
// //           </svg>

// //           <input
// //             id="product-search"
// //             name="productSearch"
// //             type="search"
// //             placeholder="Search for products..."
// //             value={searchTerm}
// //             onChange={(event) => setSearchTerm(event.target.value)}
// //             aria-label="Search products"
// //           />

// //           {searchTerm && (
// //             <button
// //               type="button"
// //               className="clear-search"
// //               onClick={() => setSearchTerm("")}
// //               aria-label="Clear search"
// //             >
// //               ×
// //             </button>
// //           )}
// //         </div>
// //       </div>
// //     </form>
// //   );
// // }



// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import "./NavbarSearch.css";

// export default function NavbarSearch() {
//   const router = useRouter();
//   const [searchTerm, setSearchTerm] = useState("");

//   const handleSearch = (event) => {
//     event.preventDefault();

//     const query = searchTerm.trim();

//     router.push(
//       query
//         ? `/products?search=${encodeURIComponent(query)}`
//         : "/products"
//     );
//   };

//   return (
//     <form
//       className="navbar-search-wrapper"
//       onSubmit={handleSearch}
//       role="search"
//     >
//       <div className="search-container">
//         <div className="search-bar">
//           <span className="search-icon-wrap">
//             <svg
//               className="search-leading-icon"
//               width="20"
//               height="20"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="1.8"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               aria-hidden="true"
//             >
//               <circle cx="11" cy="11" r="7.5" />
//               <path d="m16.5 16.5 4 4" />
//             </svg>
//           </span>

//           <input
//             id="product-search"
//             name="productSearch"
//             type="search"
//             placeholder="Discover fresh dairy products..."
//             value={searchTerm}
//             onChange={(event) => setSearchTerm(event.target.value)}
//             aria-label="Search dairy products"
//           />

//           {searchTerm && (
//             <button
//               type="button"
//               className="clear-search"
//               onClick={() => setSearchTerm("")}
//               aria-label="Clear search"
//             >
//               <svg
//                 width="15"
//                 height="15"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 aria-hidden="true"
//               >
//                 <path d="m18 6-12 12M6 6l12 12" />
//               </svg>
//             </button>
//           )}
//         </div>

//         <button
//           type="submit"
//           className="search-submit"
//           aria-label="Search products"
//         >
//           <svg
//             width="18"
//             height="18"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="currentColor"
//             strokeWidth="1.9"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             aria-hidden="true"
//           >
//             <circle cx="11" cy="11" r="7.5" />
//             <path d="m16.5 16.5 4 4" />
//           </svg>
//           <span>Search</span>
//         </button>
//       </div>
//     </form>
//   );
// }



"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import "./NavbarSearch.css";

export default function NavbarSearch() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchTerm.trim();

    router.push(
      query
        ? `/products?search=${encodeURIComponent(query)}`
        : "/products"
    );
  };

  return (
    <form
      className="navbar-search-wrapper"
      onSubmit={handleSearch}
      role="search"
    >
      <div className="search-container">
        <span className="search-icon-wrap">
          <svg
            className="search-leading-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7.5" />
            <path d="m16.5 16.5 4 4" />
          </svg>
        </span>

        <input
          id="product-search"
          name="productSearch"
          type="search"
          placeholder="Discover fresh dairy products..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          aria-label="Search dairy products"
        />

        {searchTerm && (
          <button
            type="button"
            className="clear-search"
            onClick={() => setSearchTerm("")}
            aria-label="Clear search"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </form>
  );
}
