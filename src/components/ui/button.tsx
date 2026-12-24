import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-accent-500 text-surface-950 hover:bg-accent-400 focus-visible:outline-accent-500",
  secondary:
    "bg-surface-800 text-ink-100 ring-1 ring-surface-700 hover:bg-surface-700 focus-visible:outline-surface-500",
  ghost:
    "bg-transparent text-ink-300 hover:bg-surface-800 hover:text-ink-100 focus-visible:outline-surface-600",
  danger:
    "bg-transparent text-danger-500 ring-1 ring-danger-500/40 hover:bg-danger-500/10 focus-visible:outline-danger-500",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-9 px-4 text-sm gap-2",
  lg: "h-11 px-5 text-sm gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex cursor-pointer items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
