import { NavLink } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  Library,
  Star,
  FolderOpen,
} from "lucide-react";
import type { ReactNode } from "react";

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

const navItems: NavItem[] = [
  { to: "/", label: "Dashboard", icon: <LayoutDashboard aria-hidden /> },
  { to: "/prompts", label: "Prompt Library", icon: <Library aria-hidden /> },
  { to: "/my-prompts", label: "My Prompts", icon: <FolderOpen aria-hidden /> },
  { to: "/favorites", label: "Favorites", icon: <Star aria-hidden /> },
  { to: "/learning", label: "Learning Center", icon: <BookOpen aria-hidden /> },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main navigation">
      <ul className="space-y-1">
        {navItems.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.to === "/"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent-500/10 text-accent-300"
                    : "text-ink-400 hover:bg-surface-800 hover:text-ink-100"
                }`
              }
            >
              <span aria-hidden className="[&>svg]:h-4 [&>svg]:w-4">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
