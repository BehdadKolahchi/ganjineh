"use client";

import { ErrorState } from "@/components/states";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-narrow">
      <ErrorState title="چیزی شکست" message="خطایی رخ داد و صفحه نیامد. دوباره تلاش کنید." onRetry={reset} />
    </div>
  );
}
