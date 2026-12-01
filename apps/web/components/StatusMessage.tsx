"use client";

import { Button } from "./Button";
import Link from "next/link";

type StatusType =
  | "empty"
  | "error"
  | "busy"
  | "not-found"
  | "offline"
  | "global-error"
  | "global-404";

interface StatusMessageProps {
  type: StatusType;
  /** Kata kunci pencarian (untuk pesan error/busy yang menyertakan query) */
  query?: string;
  /** Callback untuk tombol "Coba lagi" */
  onRetry?: () => void;
  /** h1 saat status menggantikan judul halaman, h2 saat judul halaman tetap tampil */
  headingLevel?: "h1" | "h2";
}

const icons = {
  empty: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="w-16 h-16 mx-auto text-border">
      <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  error: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="w-16 h-16 mx-auto text-error">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  ),
  busy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="w-16 h-16 mx-auto text-text-muted animate-spin">
      <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0110 10" strokeLinecap="round" />
    </svg>
  ),
  "not-found": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="w-16 h-16 mx-auto text-border">
      <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
      <path d="M6.5 7H20" />
      <path d="M6.5 12H20" />
      <path d="M12 8v8M16 12H8" strokeWidth="2" />
    </svg>
  ),
  offline: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="w-16 h-16 mx-auto text-border">
      <path d="M1 1l22 22M16.72 16.72A10 10 0 0112 20c-2.97 0-5.66-1.07-7.72-2.98M5 5l7.72 7.72M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83" />
    </svg>
  ),
  "global-error": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="w-16 h-16 mx-auto text-error">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  ),
  "global-404": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="w-16 h-16 mx-auto text-border">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  ),
};

const messages: Record<
  StatusType,
  { title: string; description: string; primaryAction?: { label: string; href?: string; onClick?: () => void }; secondaryAction?: { label: string; href?: string } }
> = {
  empty: {
    title: "Buku tidak ditemukan.",
    description: "Coba kata kunci lain.",
  },
  error: {
    title: "Gagal memuat hasil",
    description: 'Terjadi masalah saat mengambil data untuk "{query}".',
    primaryAction: { label: "Coba lagi", onClick: () => {} },
  },
  busy: {
    title: "Layanan sedang sibuk, coba beberapa saat lagi",
    description: 'Permintaan pencarian untuk "{query}" belum dapat diproses.',
    primaryAction: { label: "Coba lagi", onClick: () => {} },
  },
  "not-found": {
    title: "Buku tidak ditemukan",
    description: "Buku yang Anda cari tidak tersedia.",
    primaryAction: { label: "Kembali ke Beranda", href: "/" },
    secondaryAction: { label: "Cari buku", href: "/#cari" },
  },
  offline: {
    title: "Tidak ada koneksi internet",
    description: "Periksa koneksi Anda lalu coba lagi.",
    primaryAction: { label: "Coba lagi", onClick: () => {} },
  },
  "global-error": {
    title: "Terjadi kesalahan",
    description: "Terjadi masalah saat memuat halaman.",
    primaryAction: { label: "Coba lagi", onClick: () => {} },
    secondaryAction: { label: "Kembali ke Beranda", href: "/" },
  },
  "global-404": {
    title: "Halaman tidak ditemukan",
    description: "Alamat yang Anda buka tidak tersedia.",
    primaryAction: { label: "Kembali ke Beranda", href: "/" },
    secondaryAction: { label: "Cari buku", href: "/#cari" },
  },
};

export function StatusMessage({ type, query = "", onRetry, headingLevel = "h2" }: StatusMessageProps) {
  const msg = messages[type];
  const icon = icons[type];
  const title = msg.title.replace("{query}", query);
  const description = msg.description.replace("{query}", query);
  const headingClass = "font-serif text-2xl font-bold text-text mb-2";

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[300px] px-4 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="mb-4" aria-hidden="true">{icon}</div>
      {headingLevel === "h1" ? (
        <h1 className={headingClass}>{title}</h1>
      ) : (
        <h2 className={headingClass}>{title}</h2>
      )}
      <p className="text-text-secondary mb-6 max-w-md">{description}</p>
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
        {msg.primaryAction && (
          msg.primaryAction.href ? (
            <Link
              href={msg.primaryAction.href}
              className="w-full sm:w-auto"
            >
              <Button variant="primary" fullWidth className="sm:w-auto">
                {msg.primaryAction.label}
              </Button>
            </Link>
          ) : (
            <Button
              variant="primary"
              fullWidth
              className="sm:w-auto"
              onClick={msg.primaryAction.onClick || onRetry}
            >
              {msg.primaryAction.label}
            </Button>
          )
        )}
        {msg.secondaryAction && msg.secondaryAction.href && (
          <Link
            href={msg.secondaryAction.href}
            className="w-full sm:w-auto"
          >
            <Button variant="secondary" fullWidth className="sm:w-auto">
              {msg.secondaryAction.label}
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}