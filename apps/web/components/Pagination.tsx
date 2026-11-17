"use client";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  searchQuery: string;
  lang: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  searchQuery,
  lang,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const buildUrl = (page: number) => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (lang) params.set("lang", lang);
    params.set("page", String(page));
    return `/search?${params.toString()}`;
  };

  const pageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 3) {
      return [1, 2, 3, 4, 5];
    }
    if (currentPage >= totalPages - 2) {
      return [
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }
    return [
      currentPage - 2,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      currentPage + 2,
    ];
  };

  return (
    <nav
      className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2"
      aria-label="Pagination"
    >
      {/* Single row: Prev | Page Numbers | Next | (Mobile: "Hal. x dari y" below) */}
      <div className="flex items-center justify-center gap-1.5 flex-wrap">
        <a
          href={buildUrl(currentPage - 1)}
          className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 py-2 text-sm font-medium rounded-lg border border-border bg-surface text-text transition-colors ${
            currentPage === 1
              ? "opacity-50 pointer-events-none cursor-not-allowed"
              : "hover:bg-surface/80"
          }`}
          aria-label="Halaman sebelumnya"
          aria-disabled={currentPage === 1}
          rel="prev"
        >
          ← Sebelumnya
        </a>

        {/* Page numbers */}
        <div className="flex items-center gap-1">
          {pageNumbers().map((pageNum) => (
            <a
              key={pageNum}
              href={buildUrl(pageNum)}
              className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                pageNum === currentPage
                  ? "bg-primary text-white"
                  : "bg-surface text-text hover:bg-surface/80 border border-border"
              }`}
              aria-label={`Halaman ${pageNum}`}
              aria-current={pageNum === currentPage ? "page" : undefined}
            >
              {pageNum}
            </a>
          ))}
        </div>

        <a
          href={buildUrl(currentPage + 1)}
          className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 py-2 text-sm font-medium rounded-lg border border-border bg-surface text-text transition-colors ${
            currentPage === totalPages
              ? "opacity-50 pointer-events-none cursor-not-allowed"
              : "hover:bg-surface/80"
          }`}
          aria-label="Halaman berikutnya"
          aria-disabled={currentPage === totalPages}
          rel="next"
        >
          Berikutnya →
        </a>
      </div>

      {/* Mobile page indicator - show below on mobile */}
      <div className="w-full sm:hidden flex items-center justify-center py-1 text-sm text-text-secondary">
        Hal. {currentPage} dari {totalPages}
      </div>
    </nav>
  );
}