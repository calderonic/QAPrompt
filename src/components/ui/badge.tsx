interface BadgeProps {
  children: string;
}

export function Badge({ children }: BadgeProps) {
  return (
    <span className="inline-flex items-center rounded-md border border-surface-700 bg-surface-800 px-2 py-0.5 text-xs text-ink-300">
      {children}
    </span>
  );
}
