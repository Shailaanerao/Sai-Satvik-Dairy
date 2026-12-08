"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import "./Ourpromise.css";

const promises = [
  {
    id: 1,
    title: "Farm Fresh",
    description: "Fresh dairy goodness sourced from trusted farms.",
    image: "/about-dairy.jpg",
    imageAlt: "Sai Satvik dairy farm",
    tag: "FRESH FROM FARM",
  },
  {
    id: 2,
    title: "Natural & Pure",
    description: "Wholesome dairy made with care and simplicity.",
    image: "/milk.jpg",
    imageAlt: "Fresh milk",
    tag: "PURE GOODNESS",
  },
  {
    id: 3,
    title: "Quality Tested",
    description: "Quality checks that help maintain freshness and consistency.",
    image: "/paneer.jpg",
    imageAlt: "Fresh dairy paneer",
    tag: "QUALITY FIRST",
  },
  {
    id: 4,
    title: "Freshly Delivered",
    description: "Carefully delivered from our dairy to your doorstep.",
    image: "/banner/banner1.jpg",
    imageAlt: "Sai Satvik dairy delivery",
    tag: "AT YOUR DOORSTEP",
  },
];

export default function OurPromise() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      section.classList.add("promise-visible");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("promise-visible");
          observer.unobserve(section);
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="our-promise"
      className="promise-section"
      ref={sectionRef}
      aria-labelledby="promise-title"
    >
      {/* Animated background */}
      <div className="promise-background" aria-hidden="true">
        <span className="promise-glow promise-glow-one" />
        <span className="promise-glow promise-glow-two" />
        <span className="promise-orbit promise-orbit-one" />
        <span className="promise-orbit promise-orbit-two" />

        <span className="promise-particle promise-particle-one" />
        <span className="promise-particle promise-particle-two" />
        <span className="promise-particle promise-particle-three" />
        <span className="promise-particle promise-particle-four" />
      </div>

      <div className="promise-container">
        {/* Compact heading */}
        <div className="promise-heading promise-reveal">
          <span className="promise-label">
            <span className="promise-label-dot" />
            WHY SAI SATVIK
          </span>

          <h2 className="promise-title" id="promise-title">
            Our Promise to Your Family
          </h2>

          <p className="promise-intro">
            Freshness, purity and care in everything we bring to your table.
          </p>

          <div className="promise-heading-decoration" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>

        {/* Four promise cards */}
        <div className="promise-grid">
          {promises.map((promise, index) => (
            <article
              className="promise-card promise-reveal"
              key={promise.id}
              style={{ "--card-index": index }}
            >
              <div className="promise-image-wrap">
                <Image
                  src={promise.image}
                  alt={promise.imageAlt}
                  fill
                  sizes="(max-width: 600px) 76vw, (max-width: 1000px) 24vw, 25vw"
                  className="promise-image"
                  priority={index === 0}
                />

                <div className="promise-image-overlay" />

                <span className="promise-number">
                  0{promise.id}
                </span>

                <span className="promise-image-tag">
                  {promise.tag}
                </span>

                <span className="promise-image-sparkle" aria-hidden="true">
                  ✦
                </span>
              </div>

              <div className="promise-card-content">
                <span className="promise-card-indicator" />

                <h3 className="promise-card-title">
                  {promise.title}
                </h3>

                <p className="promise-card-description">
                  {promise.description}
                </p>

                <span className="promise-card-bottom-line" />
              </div>
            </article>
          ))}
        </div>

        {/* Closing message */}
        <div className="promise-closing promise-reveal">
          <span className="promise-closing-leaf" aria-hidden="true">
            ✦
          </span>

          <p>
            Everyday goodness, thoughtfully brought to your table.
          </p>

          <span className="promise-closing-leaf" aria-hidden="true">
            ✦
          </span>
        </div>
      </div>
    </section>
  );
}