interface SkeletonProps {
  /** Jumlah kartu skeleton yang ditampilkan */
  count?: number;
  /** Variasi: 'card' untuk grid buku, 'page' untuk halaman detail */
  variant?: "card" | "page";
  className?: string;
}

export function Skeleton({ count = 6, variant = "card", className = "" }: SkeletonProps) {
  if (variant === "page") {
    return (
      <div className={`animate-pulse space-y-6 ${className}`} role="status" aria-live="polite" aria-busy="true" aria-label="Memuat detail buku">
        <span className="sr-only">Memuat</span>
        {/* Cover skeleton */}
        <div className="aspect-[2/3] w-full max-w-xs mx-auto bg-border rounded-lg" />
        {/* Title skeleton */}
        <div className="space-y-3 px-2">
          <div className="h-8 bg-border rounded w-3/4" />
          <div className="h-5 bg-border rounded w-1/2" />
          <div className="h-4 bg-border rounded w-1/3" />
        </div>
        {/* Info skeleton */}
        <div className="space-y-2 px-2">
          <div className="h-4 bg-border rounded w-1/2" />
          <div className="h-4 bg-border rounded w-1/3" />
          <div className="h-4 bg-border rounded w-1/4" />
        </div>
        {/* Description skeleton */}
        <div className="space-y-3 px-2">
          <div className="h-4 bg-border rounded w-1/4" />
          <div className="h-4 bg-border rounded w-full" />
          <div className="h-4 bg-border rounded w-full" />
          <div className="h-4 bg-border rounded w-5/6" />
        </div>
      </div>
    );
  }

  // Default: card skeleton untuk grid
  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Memuat daftar buku"
    >
      <span className="sr-only">Memuat</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="bg-surface rounded-lg shadow-sm border border-border animate-pulse"
        >
          <div className="aspect-[2/3] bg-border" />
          <div className="p-3 space-y-2">
            <div className="h-4 bg-border rounded w-3/4" />
            <div className="h-3 bg-border rounded w-1/2" />
            <div className="h-3 bg-border rounded w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}