import { StatusMessage } from "@/components/StatusMessage";

export default function NotFound() {
  return (
    <main className="flex-1 min-h-screen bg-bg flex items-center justify-center">
      <StatusMessage type="global-404" headingLevel="h1" />
    </main>
  );
}