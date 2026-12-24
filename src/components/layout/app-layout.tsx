import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Menu, Sparkles, UserRound, X } from "lucide-react";
import { SidebarNav } from "./sidebar-nav";
import { DropdownMenu } from "../ui/dropdown-menu";
import { Button } from "../ui/button";

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/15 text-accent-400">
        <Sparkles aria-hidden className="h-4 w-4" />
      </span>
      <span className="text-sm font-semibold tracking-tight text-ink-100">
        QAPrompt
      </span>
    </Link>
  );
}

function AccountMenu() {
  return (
    <DropdownMenu
      trigger={
        <Button variant="ghost" size="sm" aria-label="Account menu">
          <UserRound aria-hidden className="h-4 w-4" />
          <span className="hidden sm:inline">Account</span>
          <ChevronDown aria-hidden className="h-3.5 w-3.5" />
        </Button>
      }
    >
      <p className="px-3 py-2 text-xs text-ink-400">
        Sign-in will be connected in an upcoming release.
      </p>
    </DropdownMenu>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-full">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-surface-800 bg-surface-900/60 px-4 py-6 md:flex">
        <div className="px-2">
          <Logo />
        </div>
        <div className="mt-8 flex-1">
          <SidebarNav />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-surface-800 bg-surface-950/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? (
                <X aria-hidden className="h-5 w-5" />
              ) : (
                <Menu aria-hidden className="h-5 w-5" />
              )}
            </Button>
            <div className="md:hidden">
              <Logo />
            </div>
          </div>
          <AccountMenu />
        </header>

        {/* Mobile navigation drawer */}
        {mobileNavOpen ? (
          <div
            className="fixed inset-0 top-14 z-20 bg-black/60 md:hidden"
            onClick={() => setMobileNavOpen(false)}
          >
            <nav
              aria-label="Mobile navigation"
              className="h-full w-64 border-r border-surface-800 bg-surface-900 px-4 py-6"
              onClick={(event) => event.stopPropagation()}
            >
              <SidebarNav onNavigate={() => setMobileNavOpen(false)} />
            </nav>
          </div>
        ) : null}

        <main className="flex-1 px-4 py-8 md:px-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
