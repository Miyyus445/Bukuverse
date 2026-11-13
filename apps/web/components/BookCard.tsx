"use client";

import { Book } from "@/lib/api";
import Link from "next/link";
import { BookCover } from "./BookCover";
import { Badge } from "./Badge";

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const authors = book.authors?.join(", ") || "Penulis tidak diketahui";
  const publisher = book.publisher || null;
  const year = book.publishedYear || null;

  return (
    <Link
      href={`/books/${book.id}`}
      className="group block bg-surface border border-border rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row">
        {/* Cover - kiri di mobile, atas di desktop */}
        <div className="relative w-full sm:w-20 sm:flex-shrink-0">
          <BookCover
            thumbnail={book.thumbnail}
            title={book.title}
            authors={book.authors}
            publishedYear={book.publishedYear}
            size="small"
          />
        </div>

        {/* Info - kanan di mobile, bawah di desktop */}
        <div className="flex flex-col justify-between p-3 sm:p-4 min-h-[120px] sm:min-h-0">
          {/* Title & Author */}
          <div>
            <h3 className="font-serif text-sm sm:text-base font-semibold text-text line-clamp-2 mb-1 group-hover:text-primary transition-colors">
              {book.title}
            </h3>
            <p className="text-xs text-text-secondary line-clamp-1 mb-2">{authors}</p>

            {/* Publisher & Year */}
            {(publisher || year) && (
              <p className="text-xs text-text-muted">
                {publisher && year ? `${publisher} &bull; ${year}` : publisher || year}
              </p>
            )}
          </div>

          {/* Language Badge */}
          {book.language && (
            <div className="mt-2 flex items-center">
              <Badge lang={book.language as "id" | "en"} variant="card" />
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}