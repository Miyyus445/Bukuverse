import { Skeleton } from "@/components/Skeleton";

export default function SearchLoading() {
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