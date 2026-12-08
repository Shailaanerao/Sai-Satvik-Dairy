
import ProductCard from "./ProductCard";
import "./ProductsListingCard.css";

export default function ProductGrid({
  products = [],
  onAddToCart,
  className = "products-grid",
  emptyTitle = "No products found",
  emptyMessage = "Try selecting another category.",
  loading = false,
}) {
  // Loading skeleton
  if (loading && products.length === 0) {
    return (
      <div
        className={`${className} products-grid-loading`}
        aria-label="Loading products"
        aria-busy="true"
      >
        {Array.from({ length: 12 }).map((_, index) => (
          <div
            className="products-skeleton-card"
            key={index}
          >
            <div className="products-skeleton-image" />

            <div className="products-skeleton-content">
              <span className="products-skeleton-line short" />
              <span className="products-skeleton-line title" />
              <span className="products-skeleton-line medium" />

              <div className="products-skeleton-footer">
                <span className="products-skeleton-line price" />
                <span className="products-skeleton-button" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Empty state
  if (!products.length) {
    return (
      <div className="products-empty">
        <div className="products-empty-icon">🥛</div>

        <h3 className="products-empty-title">
          {emptyTitle}
        </h3>

        <p className="products-empty-text">
          {emptyMessage}
        </p>
      </div>
    );
  }

  // Product listing
  return (
    <div
      className={className}
      aria-busy={loading}
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}
