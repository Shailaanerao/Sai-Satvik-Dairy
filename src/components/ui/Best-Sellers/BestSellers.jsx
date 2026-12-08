
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ProductGrid from "../Products-card/ProductGrid";
import useProducts from "@/hooks/useProducts";

import "./BestSellers.css";

export default function BestSellers() {
  const { fetchProducts } = useProducts();

  const [bestSellingProducts, setBestSellingProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadBestSellers = async () => {
      try {
        const productList = await fetchProducts();

        if (isMounted) {
          const filteredProducts = productList.filter(
            (product) => product.is_best_seller === true
          );

          setBestSellingProducts(filteredProducts);
        }
      } catch (error) {
        console.error("Failed to load best sellers:", error);

        if (isMounted) {
          setBestSellingProducts([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadBestSellers();

    return () => {
      isMounted = false;
    };
  }, [fetchProducts]);

  return (
    <section className="best-sellers-section">
      <div className="best-sellers-container">
        <div className="best-sellers-heading">
          <div className="best-sellers-heading-left">
            <span className="best-sellers-label">
              CUSTOMER FAVORITES
            </span>

            <h2 className="best-sellers-title">
              Our <span>Best Sellers</span>
            </h2>
          </div>

          <Link
            href="/products?section=best-sellers"
            className="best-sellers-view-btn"
          >
            View All

            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        {!isLoading && (
          <ProductGrid
            products={bestSellingProducts}
            className="best-sellers-grid"
            emptyTitle="Best sellers are coming soon"
            emptyMessage="Please check back shortly."
          />
        )}
      </div>
    </section>
  );
}
