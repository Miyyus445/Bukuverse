"use client";

import Link from "next/link";

export function Header() {
  return (
    <header
      className="sticky top-0 z-50 bg-bg/80 backdrop-blur-sm border-b border-border"
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo - kiri */}
          <Link
            href="/"
            className="flex items-center gap-2 font-serif text-xl font-bold text-text hover:opacity-80 transition-opacity"
            aria-label="Bukuverse - Beranda"
          >
            <svg
              className="w-8 h-8 text-accent"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M6.5 7H20" />
              <path d="M6.5 12H20" />
            </svg>
            <span>Bukuverse</span>
          </Link>

          {/* Ikon cari - kanan */}
          <Link
            href="/#cari"
            className="flex items-center justify-center w-11 h-11 rounded-md text-text-secondary hover:text-text hover:bg-surface transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg"
            aria-label="Cari buku"
          >
            <svg
              className="w-6 h-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}