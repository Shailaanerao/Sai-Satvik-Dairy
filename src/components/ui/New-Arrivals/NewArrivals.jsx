
"use client";

import { useEffect, useState } from "react";

import NewArrivalsHeader from "./NewArrivalsHeader";
import NewArrivalsGrid from "./NewArrivalsGrid";
import useProducts from "@/hooks/useProducts";

import "./NewArrivals.css";

export default function NewArrivals({
  customProducts,
  customTitle,
}) {
  const { fetchProducts } = useProducts();

  const [databaseProducts, setDatabaseProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadNewArrivals = async () => {
      try {
        const productList = await fetchProducts();

        if (isMounted) {
          const newArrivals = productList.filter(
            (product) => product.is_new_arrival === true
          );

          setDatabaseProducts(newArrivals);
        }
      } catch (error) {
        console.error("Failed to load new arrivals:", error);

        if (isMounted) {
          setDatabaseProducts([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadNewArrivals();

    return () => {
      isMounted = false;
    };
  }, [fetchProducts]);

  const productList = Array.isArray(customProducts)
    ? customProducts
    : databaseProducts;

  return (
    <section className="new-arrivals-section">
      <div className="new-arrivals-container">
        <NewArrivalsHeader
          title={customTitle || "New Arrivals"}
          badgeText="NEW LAUNCHES"
          viewAllLink="/products?section=new-arrivals"
        />

        {!isLoading || customProducts ? (
          <NewArrivalsGrid products={productList} />
        ) : null}
      </div>
    </section>
  );
}
