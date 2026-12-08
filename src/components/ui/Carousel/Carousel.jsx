
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import "./Carousel.css";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

// Clean image URLs if a Markdown link was accidentally saved in Supabase.
function cleanImageUrl(url) {
  if (typeof url !== "string") return "";

  const value = url.trim();

  const markdownMatch = value.match(
    /^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/
  );

  return markdownMatch ? markdownMatch[2] : value;
}

export default function Carousel() {
  const [slides, setSlides] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // ============================================
  // FETCH ADMIN-MANAGED CAROUSEL SLIDES
  // ============================================

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    async function loadSlides() {
      try {
        const response = await fetch(`${API_URL}/carousels`, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Carousel API failed with status ${response.status}`
          );
        }

        const result = await response.json();

        if (!result || !Array.isArray(result.slides)) {
          throw new Error("Invalid carousel API response.");
        }

        const activeSlides = result.slides
          .filter(
            (slide) =>
              slide.is_active === true ||
              slide.is_active === "true"
          )
          .map((slide) => ({
            ...slide,
            image_url: cleanImageUrl(slide.image_url),
            mobile_image_url: cleanImageUrl(
              slide.mobile_image_url
            ),
          }))
          .filter((slide) => slide.image_url)
          .sort(
            (a, b) =>
              (Number(a.sort_order) || 0) -
              (Number(b.sort_order) || 0)
          );

        if (!isCurrent) return;

        setSlides(activeSlides);
        setCurrentIndex(0);
      } catch (error) {
        if (
          error.name === "AbortError" ||
          !isCurrent
        ) {
          return;
        }

        console.error(
          "Database carousel fetch failed:",
          error
        );

        // Never show old hardcoded banners.
        setSlides([]);
        setCurrentIndex(0);
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    loadSlides();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, []);

  // ============================================
  // AUTOMATIC SLIDE MOVEMENT
  // ============================================

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((previousIndex) =>
        previousIndex >= slides.length - 1
          ? 0
          : previousIndex + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  // ============================================
  // PREVIOUS SLIDE
  // ============================================

  const handlePrev = () => {
    if (slides.length <= 1) return;

    setCurrentIndex((previousIndex) =>
      previousIndex === 0
        ? slides.length - 1
        : previousIndex - 1
    );
  };

  // ============================================
  // NEXT SLIDE
  // ============================================

  const handleNext = () => {
    if (slides.length <= 1) return;

    setCurrentIndex((previousIndex) =>
      previousIndex >= slides.length - 1
        ? 0
        : previousIndex + 1
    );
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div
        className="carousel-container"
        aria-label="Loading homepage banners"
      />
    );
  }

  // ============================================
  // NO ACTIVE DATABASE SLIDES
  // ============================================

  if (slides.length === 0) {
    return null;
  }

  // ============================================
  // MAIN CAROUSEL
  // ============================================

  return (
    <div
      className="carousel-container"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setIsPaused(false);
        }
      }}
      aria-label="Homepage promotional banners"
    >
      {/* SLIDING TRACK */}

      <div
        className="carousel-track"
        style={{
          transform: `translateX(-${currentIndex * 100}%)`,
        }}
      >
        {slides.map((slide, index) => {
          const imageUrl = slide.image_url;
          const mobileImageUrl = slide.mobile_image_url;

          const title = slide.title || "";
          const buttonText =
            slide.button_text || "Explore Now";
          const linkUrl = slide.link_url || "/products";

          return (
            <div
              key={slide.id}
              className={`carousel-slide ${
                currentIndex === index ? "is-active" : ""
              }`}
              aria-hidden={currentIndex !== index}
            >
              {/* RESPONSIVE BANNER IMAGE */}

              <picture>
                {mobileImageUrl && (
                  <source
                    media="(max-width: 600px)"
                    srcSet={mobileImageUrl}
                  />
                )}

                <img
                  src={imageUrl}
                  alt={title}
                  className="slide-bg-image"
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={
                    index === 0 ? "high" : "auto"
                  }
                />
              </picture>

              {/* IMAGE OVERLAY */}

              <div className="slide-overlay" />

              {/* SLIDE CONTENT */}

              <div className="slide-content">
                {slide.badge && (
                  <span className="slide-badge">
                    {slide.badge}
                  </span>
                )}

                <h2 className="slide-title">
                  {title}
                </h2>

                {slide.description && (
                  <p className="slide-description">
                    {slide.description}
                  </p>
                )}

                {buttonText && (
                  <Link
                    href={linkUrl}
                    className="slide-btn"
                    tabIndex={
                      currentIndex === index ? 0 : -1
                    }
                  >
                    {buttonText}

                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line
                        x1="5"
                        y1="12"
                        x2="19"
                        y2="12"
                      />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* NAVIGATION ARROWS AND DOTS */}

      {slides.length > 1 && (
        <>
          {/* PREVIOUS ARROW */}

          <button
            type="button"
            onClick={handlePrev}
            className="carousel-arrow arrow-prev"
            aria-label="Previous Slide"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* NEXT ARROW */}

          <button
            type="button"
            onClick={handleNext}
            className="carousel-arrow arrow-next"
            aria-label="Next Slide"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* SLIDE INDICATORS */}

          <div className="carousel-dots">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`dot ${
                  currentIndex === index ? "active" : ""
                }`}
                onClick={() => setCurrentIndex(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={
                  currentIndex === index ? "true" : undefined
                }
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
