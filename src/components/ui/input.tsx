import type { InputHTMLAttributes, ReactNode } from "react";
import { Search } from "lucide-react";

interface FieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, error, children }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-sm font-medium text-ink-100"
      >
        {label}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-xs text-danger-500">{error}</p> : null}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ className = "", invalid, ...props }: InputProps) {
  return (
    <input
      className={`h-10 w-full rounded-lg border bg-surface-900 px-3 text-sm text-ink-100 placeholder:text-ink-400 transition-colors focus:outline-none focus:ring-2 focus:ring-accent-500/40 focus:border-accent-500 ${
        invalid ? "border-danger-500/60" : "border-surface-700 hover:border-surface-600"
      } ${className}`}
      {...props}
    />
  );
}

export function Textarea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    invalid?: boolean;
  },
) {
  const { className = "", invalid, ...rest } = props;
  return (
    <textarea
      className={`w-full rounded-lg border bg-surface-900 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-400 transition-colors hover:border-surface-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/40 ${
        invalid ? "border-danger-500/60" : "border-surface-700"
      } ${className}`}
      {...rest}
    />
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-surface-700 bg-surface-900 pr-3 pl-9 text-sm text-ink-100 placeholder:text-ink-400 transition-colors hover:border-surface-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/40"
      />
    </div>
  );
}
