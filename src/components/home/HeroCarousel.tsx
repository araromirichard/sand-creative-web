"use client";

import { useState, useEffect, useCallback } from "react";
import styles from "./HeroCarousel.module.scss";

const SLIDES = [
  { src: "/hero/hero-6-studio.webp",      label: "Podcast & Studio Design",     pos: "center center" },
  { src: "/hero/hero-2-scaffold.jpg",     label: "LED Wall Build",              pos: "center center" },
  { src: "/hero/hero-7-photography.jpg",  label: "Professional Photography",    pos: "center 30%" },
  { src: "/hero/hero-1-cinema.jpg",       label: "Cinema Screen Installation",  pos: "center center" },
  { src: "/hero/hero-8-audio.jpg",        label: "Audio & Sound Systems",       pos: "center top" },
  { src: "/hero/hero-3-billboard.jpg",    label: "Outdoor Digital Billboard",   pos: "center top" },
  { src: "/hero/hero-5-team.jpg",         label: "Auditorium AV Setup",         pos: "center center" },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);

  const advance = useCallback(() => {
    setActive((prev) => (prev + 1) % SLIDES.length);
  }, []);

  useEffect(() => {
    const id = setInterval(advance, 5000);
    return () => clearInterval(id);
  }, [advance]);

  return (
    <div className={styles.carousel} aria-label="Sand Creative project showcase">
      {SLIDES.map((slide, i) => (
        <div
          key={slide.src}
          className={styles.carousel__slide}
          aria-hidden={i !== active}
          style={{
            opacity: i === active ? 1 : 0,
            zIndex: i === active ? 1 : 0,
            ...(i === active ? { transition: "none" } : {}),
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.src}
            alt={slide.label}
            className={styles.carousel__img}
            style={{ objectPosition: slide.pos }}
            loading={i === 0 ? "eager" : "lazy"}
          />
          <div className={styles.carousel__overlay} />
          <span className={styles.carousel__label}>{slide.label}</span>
        </div>
      ))}

      <nav className={styles.carousel__dots} aria-label="Slide navigation">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.src}
            className={`${styles.carousel__dot}${i === active ? ` ${styles["carousel__dot--active"]}` : ""}`}
            onClick={() => setActive(i)}
            aria-label={`Show: ${slide.label}`}
            aria-current={i === active}
          />
        ))}
      </nav>
    </div>
  );
}
