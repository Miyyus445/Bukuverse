"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getBookById, ApiError } from "@/lib/api";
import type { Book } from "@/lib/api";
import { BookCover } from "@/components/BookCover";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { StatusMessage } from "@/components/StatusMessage";

const SEARCH_HISTORY_KEY = "bukuverse-last-search-url";

/** Deskripsi Google Books sering berisi HTML; tampilkan sebagai teks polos. */
function descriptionToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .trim();
}

function BookDetailPageContent() {
  const params = useParams();
  const id = params.id as string;

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [hasSearchHistory, setHasSearchHistory] = useState(false);
  // Naikkan nilai ini untuk mengulang fetch saat tombol "Coba lagi" ditekan
  const [retryKey, setRetryKey] = useState(0);

  // Cek sessionStorage untuk riwayat pencarian (PALING ATAS - sebelum early return)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const lastSearchUrl = sessionStorage.getItem(SEARCH_HISTORY_KEY);
      setHasSearchHistory(!!lastSearchUrl);
    }
  }, []);

  // Simpan URL pencarian saat user datang dari halaman search (PALING ATAS)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const referrer = document.referrer;
      if (referrer.includes("/search?")) {
        sessionStorage.setItem(SEARCH_HISTORY_KEY, referrer);
        setHasSearchHistory(true);
      }
    }
  }, []);

  useEffect(() => {
    async function fetchBook() {
      try {
        setLoading(true);
        setError(null);
        const data = await getBookById(id);
        setBook(data);
      } catch (err) {
        if (err instanceof ApiError && err.statusCode === 404) {
          setError("not-found");
        } else {
          setError("error");
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchBook();
    }
  }, [id, retryKey]);

  if (loading) {
    return (
      <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="animate-pulse space-y-4" role="status" aria-live="polite">
            <span className="sr-only">Memuat</span>
            <div className="aspect-[2/3] max-w-xs mx-auto bg-border rounded-lg" />
            <div className="h-6 bg-border rounded w-1/2 mx-auto" />
            <div className="h-4 bg-border rounded w-3/4 mx-auto" />
            <div className="h-4 bg-border rounded w-1/2 mx-auto" />
            <div className="h-32 bg-border rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (error === "not-found") {
    return (
      <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
        <StatusMessage type="not-found" headingLevel="h1" />
      </main>
    );
  }

  if (error === "error") {
    return (
      <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
        <StatusMessage
          type="global-error"
          headingLevel="h1"
          onRetry={() => setRetryKey((key) => key + 1)}
        />
      </main>
    );
  }

  if (!book) {
    return null;
  }

  const authors = book.authors?.join(", ") || "Tidak tersedia";
  const authorArray = book.authors || [];
  const publisher = book.publisher || "Tidak tersedia";
  const year = book.publishedYear ? String(book.publishedYear) : "Tidak tersedia";
  const language = book.language || "Tidak tersedia";
  const description = book.description ? descriptionToText(book.description) : "Tidak tersedia";
  const previewLink = book.previewLink;

  const getSearchUrl = () => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem(SEARCH_HISTORY_KEY) || "/";
    }
    return "/";
  };

  return (
    <main className="flex-1 min-h-screen bg-bg py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm" aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-text-secondary">
            <li>
              <Link href="/" className="hover:text-text transition-colors font-medium">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            {hasSearchHistory && (
              <>
                <li>
                  <Link
                    href={getSearchUrl()}
                    className="hover:text-text transition-colors font-medium"
                  >
                    Hasil pencarian
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
              </>
            )}
            <li className="text-text truncate max-w-xs font-serif" aria-current="page">
              {book.title}
            </li>
          </ol>
        </nav>

        {/* Kembali ke hasil pencarian (hanya jika ada riwayat) */}
        {hasSearchHistory && (
          <div className="mb-6">
            <Link
              href={getSearchUrl()}
              className="inline-flex items-center gap-2 text-sm text-accent hover:text-primary transition-colors font-medium"
            >
              ← Kembali ke hasil pencarian
            </Link>
          </div>
        )}

        {/* Layout responsif */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cover + Button (kiri di desktop, atas di mobile) */}
          <div className="lg:w-2/5 flex-shrink-0 flex flex-col items-center lg:items-start">
            <BookCover
              thumbnail={book.thumbnail}
              title={book.title}
              authors={book.authors}
              publishedYear={book.publishedYear}
              size="large"
            />

            {previewLink && (
              <a
                href={previewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-full lg:w-auto"
              >
                <Button variant="primary" fullWidth className="lg:w-auto">
                  Baca di Google Books
                </Button>
              </a>
            )}
          </div>

          {/* Info + Sinopsis (kanan di desktop, bawah di mobile) */}
          <div className="lg:w-3/5 flex flex-col flex-1">
            <h1 className="font-serif text-2xl lg:text-3xl font-bold text-text mb-2">
              {book.title}
            </h1>

            {/* Penulis - chips jika banyak */}
            <div className="mb-4 flex flex-wrap gap-1.5">
              {authorArray.length > 0 ? (
                authorArray.map((author: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 text-sm text-text-secondary bg-surface border border-border rounded-full"
                  >
                    {author}
                  </span>
                ))
              ) : (
                <span className="text-text-secondary">Tidak tersedia</span>
              )}
            </div>

            {/* Info Card */}
            <div className="bg-surface border border-border rounded-lg p-4 mb-6">
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Penerbit</dt>
                  <dd className="text-text font-medium text-right">{publisher}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Tahun terbit</dt>
                  <dd className="text-text font-medium text-right">{year}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Bahasa</dt>
                  <dd className="text-text font-medium text-right flex items-center gap-2">
                    {language !== "Tidak tersedia" && (
                      <Badge lang={language as "id" | "en"} variant="detail" />
                    )}
                    <span>{language}</span>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Sinopsis dengan fitur lipat */}
            <div className="flex-1">
              <h2 className="font-serif text-lg font-semibold text-text mb-3">
                Sinopsis
              </h2>
              <div className="prose prose-invert max-w-none">
                <p
                  className={`text-text-secondary leading-relaxed whitespace-pre-line ${
                    !showFullDescription ? "line-clamp-6" : ""
                  }`}
                >
                  {description}
                </p>
                {description.split("\n").length > 6 || description.length > 400 ? (
                  <Button
                    variant="secondary"
                    className="mt-3"
                    onClick={() => setShowFullDescription(!showFullDescription)}
                  >
                    {showFullDescription ? "Tutup" : "Baca selengkapnya"}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function BookDetailSkeleton() {
  return (
    <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
      <div className="max-w-3xl mx-auto px-4 text-center">
        <div className="animate-pulse space-y-4" role="status" aria-live="polite">
          <span className="sr-only">Memuat</span>
          <div className="aspect-[2/3] max-w-xs mx-auto bg-border rounded-lg" />
          <div className="h-6 bg-border rounded w-1/2 mx-auto" />
          <div className="h-4 bg-border rounded w-3/4 mx-auto" />
          <div className="h-4 bg-border rounded w-1/2 mx-auto" />
          <div className="h-32 bg-border rounded" />
        </div>
      </div>
    </main>
  );
}

export default function BookDetailPage() {
  return (
    <Suspense fallback={<BookDetailSkeleton />}>
      <BookDetailPageContent />
    </Suspense>
  );
}