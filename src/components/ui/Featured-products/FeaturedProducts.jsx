
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ProductGrid from "../Products-card/ProductGrid";
import useProducts from "@/hooks/useProducts";

import "./FeaturedProducts.css";

export default function FeaturedProducts() {
  const { fetchProducts } = useProducts();

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadFeaturedProducts = async () => {
      try {
        const productList = await fetchProducts();

        if (isMounted) {
          const filteredProducts = productList.filter(
            (product) => product.featured === true
          );

          setFeaturedProducts(filteredProducts);
        }
      } catch (error) {
        console.error("Failed to load featured products:", error);

        if (isMounted) {
          setFeaturedProducts([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadFeaturedProducts();

    return () => {
      isMounted = false;
    };
  }, [fetchProducts]);

  return (
    <section className="featured-section">
      <div className="featured-container">
        <div className="featured-heading">
          <div className="featured-heading-left">
            <h2 className="featured-title">
              Featured <span>Products</span>
            </h2>
          </div>

          <Link
            href="/products?section=featured"
            className="featured-view-btn"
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
            products={featuredProducts}
            className="featured-grid"
            emptyTitle="Featured products are coming soon"
            emptyMessage="Please check back shortly."
          />
        )}
      </div>
    </section>
  );
}
