"use client";

import { useEffect, useState } from "react";
import { StatusMessage } from "@/components/StatusMessage";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Cek status online saat mount
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
        <StatusMessage type="offline" headingLevel="h1" onRetry={() => window.location.reload()} />
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
      <StatusMessage type="global-error" headingLevel="h1" onRetry={reset} />
    </main>
  );
}