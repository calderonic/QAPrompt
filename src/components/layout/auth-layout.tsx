import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 py-12">
      <Link to="/" className="mb-8 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/15 text-accent-400">
          <Sparkles aria-hidden className="h-4 w-4" />
        </span>
        <span className="text-base font-semibold tracking-tight text-ink-100">
          QAPrompt
        </span>
      </Link>
      <div className="w-full max-w-sm rounded-xl border border-surface-800 bg-surface-900 p-6">
        <h1 className="text-lg font-semibold tracking-tight text-ink-100">
          {title}
        </h1>
        <p className="mt-1 text-sm text-ink-400">{description}</p>
        <div className="mt-6">{children}</div>
      </div>
      <div className="mt-6 text-sm text-ink-400">{footer}</div>
    </div>
  );
}
