"use client";

import Image from "next/image";
import { useState } from "react";

interface BookCoverProps {
  /** URL thumbnail dari Google Books */
  thumbnail?: string | null;
  /** Judul buku (digunakan untuk hash warna dan placeholder) */
  title: string;
  /** Penulis buku */
  authors?: string[];
  /** Tahun terbit */
  publishedYear?: string | number | null;
  /** ID buku (untuk alt text) */
  id?: string;
  /** Ukuran cover: 'small' (80px lebar untuk mobile card), 'medium', 'large' */
  size?: "small" | "medium" | "large";
  /** Class tambahan */
  className?: string;
}

// 6 warna gelap untuk placeholder (sesuai DESIGN_SPEC)
const PLACEHOLDER_COLORS = [
  "#1E2A44",
  "#1F3A32",
  "#3A1F28",
  "#2A2A33",
  "#2B2147",
  "#3A2A1E",
];

/**
 * Menghasilkan hash deterministik dari string (simple djb2)
 */
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
}

/**
 * Mengambil monogram dari judul:
 * - Maks 2 huruf: huruf pertama dari 2 kata pertama
 * - Jika satu kata: 2 huruf pertama
 */
function getMonogram(title: string): string {
  const words = title.trim().split(/\s+/);
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * Mengubah http:// ke https://
 */
function normalizeImageUrl(url: string): string {
  return url.replace(/^http:/, "https:");
}

export function BookCover({
  thumbnail,
  title,
  authors: _authors,
  publishedYear: _publishedYear,
  id: _id,
  size = "medium",
  className = "",
}: BookCoverProps) {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Deterministic color from title hash
  const colorIndex = hashString(title) % PLACEHOLDER_COLORS.length;
  const bgColor = PLACEHOLDER_COLORS[colorIndex];

  const monogram = getMonogram(title);

  // Size classes
  const sizeStyles = {
    small: "w-20 h-20 sm:w-20 sm:h-30 flex-shrink-0",
    medium: "w-full aspect-[2/3]",
    large: "w-full max-w-xs mx-auto aspect-[2/3]",
  };

  const showPlaceholder = !thumbnail || imageError;

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setImageError(true);
    setIsLoading(false);
  };

  if (showPlaceholder) {
    return (
      <div
        className={`${sizeStyles[size]} rounded-lg overflow-hidden relative ${className}`}
        style={{ backgroundColor: bgColor }}
        role="img"
        aria-label={`Sampul ${title}`}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-none"
            aria-hidden="true"
          >
            {monogram}
          </span>
        </div>
      </div>
    );
  }

  const normalizedSrc = normalizeImageUrl(thumbnail);

  return (
    <div
      className={`${sizeStyles[size]} rounded-lg overflow-hidden relative ${className}`}
      role="img"
      aria-label={`Sampul ${title}`}
    >
      <Image
        src={normalizedSrc}
        alt={`Sampul ${title}`}
        fill
        sizes="(max-width: 639px) 80px, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
        className={`object-cover transition-opacity duration-300 ${isLoading ? "opacity-0" : "opacity-100"}`}
        onLoad={handleLoad}
        onError={handleError}
        loading="lazy"
      />
      {isLoading && (
        <div
          className="absolute inset-0 bg-border animate-pulse rounded-lg"
          aria-hidden="true"
        />
      )}
    </div>
  );
}