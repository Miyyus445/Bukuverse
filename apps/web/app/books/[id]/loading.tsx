import { Skeleton } from "@/components/Skeleton";

export default function BookDetailLoading() {
  return (
    <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
      <div className="max-w-3xl mx-auto px-4 text-center">
        <Skeleton variant="page" />
      </div>
    </main>
  );
}