"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { getCuratedBooks, ApiError } from "@/lib/api";
import type { Book } from "@/lib/api";
import { BookCard } from "@/components/BookCard";
import { SearchBar } from "@/components/SearchBar";
import { Skeleton } from "@/components/Skeleton";
import { StatusMessage } from "@/components/StatusMessage";
import { useRouter } from "next/navigation";

const POPULAR_AUTHORS = [
  { name: "Pramoedya", query: "Pramoedya" },
  { name: "Andrea Hirata", query: "Andrea Hirata" },
  { name: "Tere Liye", query: "Tere Liye" },
];

function HomeContent() {
  const router = useRouter();
  const [curatedBooks, setCuratedBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchCurated = async () => {
    try {
      setLoading(true);
      setError(null);
      const books = await getCuratedBooks();
      // Batasi maksimal 12 buku
      setCuratedBooks(books.slice(0, 12));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Gagal memuat Karya Indonesia Ternama");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchCurated();
    };

    void load();
  }, []);

  return (
    <main className="flex-1 min-h-screen bg-bg">
      {/* Hero Section */}
      <section className="bg-surface border-b border-border py-10 sm:py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text text-center mb-3">
            Bukuverse
          </h1>
          <p className="text-text-secondary text-center mb-8 max-w-2xl mx-auto leading-relaxed">
            Eksplorasi mahakarya sastra dan khazanah literatur Indonesia pilihan dengan kurasi
            mendalam.
          </p>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto mb-8">
            <SearchBar
              id="cari"
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearchSubmit}
            />
          </div>

          {/* Popular Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-center">
            <span className="text-sm text-text-secondary whitespace-nowrap">Populer:</span>
            {POPULAR_AUTHORS.map(({ name, query }) => (
              <Link
                key={query}
                href={`/search?q=${encodeURIComponent(query)}&by=author`}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 py-1.5 text-sm font-medium text-text-secondary bg-surface border border-border rounded-full hover:bg-border hover:text-text transition-colors"
              >
                {name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Karya Indonesia Ternama */}
      <section className="py-10 px-4" aria-labelledby="curated-heading">
        <div className="max-w-5xl mx-auto">
          <header className="mb-8">
            <h2
              id="curated-heading"
              className="font-serif text-2xl sm:text-3xl font-bold text-text mb-2"
            >
              Karya Indonesia Ternama
            </h2>
            <p className="text-text-secondary max-w-2xl">
              Koleksi kanonik yang membentuk pilar kesusastraan nusantara lintas masa.
            </p>
          </header>

          {loading && <Skeleton count={12} />}

          {error && !loading && (
            <StatusMessage
              type="error"
              onRetry={fetchCurated}
              query="Karya Indonesia Ternama"
            />
          )}

          {!loading && !error && curatedBooks.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {curatedBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}

          {/* Kosong: sembunyikan section (tidak render apa-apa) */}
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<Skeleton count={12} />}>
      <HomeContent />
    </Suspense>
  );
}