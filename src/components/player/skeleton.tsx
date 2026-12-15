import { ui } from "@/lib/ui";

export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={ui("skeleton", className)} />;
}

export function ScreenSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" className={ui("screen-skeleton")} aria-label="Cargando">
      <Skeleton className={ui("skeleton-heading")} />
      {Array.from({ length: rows }, (_, index) => (
        <div className={ui("skeleton-card")} key={index}>
          <Skeleton className={ui("skeleton-line", "skeleton-line-short")} />
          <Skeleton className={ui("skeleton-line")} />
          <Skeleton className={ui("skeleton-line", "skeleton-line-medium")} />
        </div>
      ))}
    </div>
  );
}
