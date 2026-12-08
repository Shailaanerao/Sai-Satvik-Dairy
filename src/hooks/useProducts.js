"use client";

import { useCallback, useState } from "react";
import useApi from "@/hooks/useApi";

export default function useProducts() {
  const { get, loading, error } = useApi();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [pairings, setPairings] = useState([]);

  // ==========================================
  // FETCH ALL PRODUCTS
  // ==========================================

  const fetchProducts = useCallback(
    async (params = "") => {
      try {
        const response = await get(`/products${params}`);

        const productList =
          response?.products ||
          response?.data?.products ||
          response?.data ||
          [];

        const safeProducts = Array.isArray(productList)
          ? productList
          : [];

        setProducts(safeProducts);

        return safeProducts;
      } catch (requestError) {
        setProducts([]);
        throw requestError;
      }
    },
    [get]
  );

  // ==========================================
  // FETCH PRODUCT BY SLUG
  // ==========================================

  // ==========================================
  // FETCH PRODUCT BY SLUG
  // ==========================================

  const fetchProduct = useCallback(
    async (slug) => {
      if (!slug) {
        setProduct(null);
        return null;
      }

      try {
        const response = await get(
          `/products/${encodeURIComponent(slug)}`
        );

        const productData =
          response?.product ||
          response?.data?.product ||
          response?.data ||
          null;

        if (!productData) {
          throw new Error("Product not found");
        }

        setProduct(productData);

        return productData;
      } catch (requestError) {
        console.error(
          `Failed to fetch product "${slug}":`,
          requestError
        );

        throw requestError;
      }
    },
    [get]
  );

  // ==========================================
  // FETCH PRODUCT PAIRINGS FROM DATABASE
  // ==========================================

  const fetchProductPairings = useCallback(
    async () => {
      try {
        const response = await get("/products/pairings");

        const pairingList =
          response?.pairings ||
          response?.data?.pairings ||
          [];

        const safePairings = Array.isArray(pairingList)
          ? pairingList
          : [];

        setPairings(safePairings);

        return safePairings;
      } catch (requestError) {
        setPairings([]);
        throw requestError;
      }
    },
    [get]
  );

  // ==========================================
  // FETCH PRODUCTS BY CATEGORY
  // ==========================================

  const fetchByCategory = useCallback(
    async (category) => {
      if (!category) {
        return fetchProducts();
      }

      return fetchProducts(
        `?category=${encodeURIComponent(category)}`
      );
    },
    [fetchProducts]
  );

  // ==========================================
  // SEARCH PRODUCTS
  // ==========================================

  const search = useCallback(
    async (query) => {
      if (!query?.trim()) {
        return fetchProducts();
      }

      return fetchProducts(
        `?search=${encodeURIComponent(query.trim())}`
      );
    },
    [fetchProducts]
  );

  // ==========================================
  // FETCH CATEGORIES
  // ==========================================

  const fetchCategories = useCallback(async () => {
    try {
      const response = await get("/categories");

      const categoryList =
        response?.categories ||
        response?.data?.categories ||
        response?.data ||
        [];

      const safeCategories = Array.isArray(categoryList)
        ? categoryList
        : [];

      setCategories(safeCategories);

      return safeCategories;
    } catch (requestError) {
      setCategories([]);
      throw requestError;
    }
  }, [get]);

  // ==========================================
  // RETURN
  // ==========================================

  return {
    products,
    categories,
    product,
    pairings,

    loading,
    error,

    fetchProducts,
    fetchProduct,
    fetchProductPairings,
    fetchByCategory,
    search,
    fetchCategories,
  };
}
