export function LoadingIndicator({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-3 px-6 py-12 text-sm text-ink-400"
    >
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-surface-600 border-t-accent-500" />
      {label}
    </div>
  );
}
