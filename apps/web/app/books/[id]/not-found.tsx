import { StatusMessage } from "@/components/StatusMessage";

export default function BookNotFound() {
  return (
    <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
      <StatusMessage type="not-found" headingLevel="h1" />
    </main>
  );
}