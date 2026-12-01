"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { searchBooks, SearchBooksResponse, ApiError } from "@/lib/api";
import type { Book } from "@/lib/api";
import { BookCard } from "@/components/BookCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterBahasa } from "@/components/FilterBahasa";
import { Pagination } from "@/components/Pagination";
import { Skeleton } from "@/components/Skeleton";
import { StatusMessage } from "@/components/StatusMessage";

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Ambil nilai langsung dari URL (source of truth)
  const q = searchParams.get("q") || "";
  const lang = (searchParams.get("lang") || "") as "" | "id" | "en";
  const by = (searchParams.get("by") || "") as "" | "author";
  const page = parseInt(searchParams.get("page") || "1", 10);

  // State untuk input teks (search box)
  const [searchQuery, setSearchQuery] = useState(q);
  // Sinkronkan input dengan URL (q) saat navigasi mengubah query,
  // tanpa menghapus apa yang sedang diketik user
  const [prevQ, setPrevQ] = useState(q);
  if (q !== prevQ) {
    setPrevQ(q);
    setSearchQuery(q);
  }
  const [results, setResults] = useState<SearchBooksResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<"error" | "busy" | null>(null);
  // Naikkan nilai ini untuk mengulang fetch saat tombol "Coba lagi" ditekan
  const [retryKey, setRetryKey] = useState(0);

  // Fetch books ketika URL params berubah
  useEffect(() => {
    async function fetchBooks() {
      if (!q.trim()) {
        setResults({ items: [], totalItems: 0, page: 1, pageSize: 12 });
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setErrorType(null);
        const data = await searchBooks(q, page, 12, lang || undefined, by || undefined);
        setResults(data);
      } catch (err) {
        console.error(err);
        // Cek apakah error 429 (rate limit / sibuk) via ApiError
        if (err instanceof ApiError && err.statusCode === 429) {
          setErrorType("busy");
          setError("Layanan sedang sibuk, coba beberapa saat lagi");
        } else {
          setErrorType("error");
          setError("Gagal memuat hasil");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchBooks();
  }, [q, lang, page, by, retryKey]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (lang) params.set("lang", lang);
    if (by) params.set("by", by);
    params.set("page", "1");
    router.push(`/search?${params.toString()}`);
  };

  const totalPages = results ? Math.ceil(results.totalItems / results.pageSize) : 0;

  return (
    <main className="flex-1 min-h-screen bg-bg">
      {/* Search Header */}
      <section className="bg-surface border-b border-border py-6 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Search Bar - terisi nilai q dari URL */}
          <SearchBar
            id="cari"
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={handleSearch}
          />

          {/* Language Filter */}
          <FilterBahasa
            currentLang={lang}
            searchQuery={searchQuery}
            by={by}
          />

          {/* Results Title & Count */}
          <div className="mt-6">
            <h1 className="font-serif text-2xl font-bold text-text">
              {q || "Pencarian Buku"}
            </h1>
            {q && results && results.totalItems > 0 && (
              <p className="mt-2 text-sm text-text-secondary">
                Ditemukan {results.totalItems} buku
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="py-8 px-4" aria-labelledby="results-heading">
        <div className="max-w-5xl mx-auto">
          {loading && <Skeleton count={12} />}

          {/* Error / Busy */}
          {(errorType === "error" || errorType === "busy") && !loading && (
            <StatusMessage
              type={errorType}
              query={q}
              onRetry={() => setRetryKey((key) => key + 1)}
            />
          )}

          {/* Empty */}
          {!loading && !errorType && results && results.items.length === 0 && (
            <StatusMessage type="empty" query={q} />
          )}

          {/* Results with pagination */}
          {!loading && !errorType && results && results.items.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                {results.items.map((book: Book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>

              {totalPages > 1 && (
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={(newPage) => {
                    const params = new URLSearchParams();
                    if (searchQuery.trim()) params.set("q", searchQuery.trim());
                    if (lang) params.set("lang", lang);
                    if (by) params.set("by", by);
                    params.set("page", String(newPage));
                    router.push(`/search?${params.toString()}`);
                  }}
                  searchQuery={searchQuery}
                  lang={lang}
                />
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function SearchPageSkeleton() {
  return (
    <main className="flex-1 min-h-screen bg-bg">
      <section className="bg-surface border-b border-border py-6 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="animate-pulse space-y-4 max-w-xl mx-auto" role="status" aria-live="polite">
            <span className="sr-only">Memuat</span>
            <div className="h-10 bg-border rounded w-3/4" />
            <div className="h-10 bg-border rounded w-1/2" />
          </div>
        </div>
      </section>
      <section className="py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <Skeleton count={12} />
        </div>
      </section>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageSkeleton />}>
      <SearchPageContent />
    </Suspense>
  );
}