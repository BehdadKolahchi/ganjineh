"use client";

import { useRouter } from "next/navigation";
import { IslimiDivider } from "@/components/ornaments";
import { Icon } from "@/components/icon";

export function ErrorState({
  title = "چیزی از دست رفت",
  message = "دریافت اطلاعات ناکام ماند. شاید شبکه در دسترس نباشد.",
  onRetry,
  retryLabel = "دوباره تلاش کن",
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  const router = useRouter();

  return (
    <div className="state-panel" role="alert">
      <Icon name="book" size={30} className="state-icon" />
      <div>
        <h2 className="state-title">{title}</h2>
        <p className="state-message">{message}</p>
      </div>
      <button type="button" onClick={onRetry ?? (() => router.refresh())} className="secondary-button">
        <Icon name="retry" size={17} />
        {retryLabel}
      </button>
    </div>
  );
}

export function EmptyState({
  title,
  message,
  children,
}: {
  title: string;
  message?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="state-panel">
      <IslimiDivider className="w-40" />
      <h2 className="state-title">{title}</h2>
      {message && <p className="state-message">{message}</p>}
      {children}
    </div>
  );
}

export function VerseSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="space-y-5 py-4" aria-label="در حال بارگذاری شعر" role="status">
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className="skeleton-beyt">
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}
