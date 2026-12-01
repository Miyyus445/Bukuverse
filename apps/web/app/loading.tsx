import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main className="flex-1 min-h-screen bg-bg">
      <Skeleton count={12} />
    </main>
  );
}