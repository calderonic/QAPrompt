import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  FolderOpen,
  Library,
  Star,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "../../components/ui/page-header";
import { Card, CardBody } from "../../components/ui/card";

const modules = [
  {
    to: "/prompts",
    label: "QA Prompt Library",
    description: "Browse predefined prompts by category.",
    icon: <Library aria-hidden />,
  },
  {
    to: "/my-prompts",
    label: "My Prompts",
    description: "Create and organize your personal prompts.",
    icon: <FolderOpen aria-hidden />,
  },
  {
    to: "/favorites",
    label: "Favorites",
    description: "Quick access to prompts you saved.",
    icon: <Star aria-hidden />,
  },
  {
    to: "/learning",
    label: "Learning Center",
    description: "Guides and topics for QA practice.",
    icon: <BookOpen aria-hidden />,
  },
];

const stats = [
  { label: "My prompts", icon: <FolderOpen aria-hidden /> },
  { label: "Favorites", icon: <Star aria-hidden /> },
];

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Your overview of prompts, favorites, and learning resources."
      />

      <section aria-labelledby="stats-heading" className="mt-8">
        <h2 id="stats-heading" className="sr-only">
          Statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardBody className="flex items-center justify-between">
                <span className="text-sm text-ink-400">{stat.label}</span>
                <span className="flex items-center gap-2 text-sm text-ink-400">
                  <span aria-hidden className="[&>svg]:h-4 [&>svg]:w-4">
                    {stat.icon}
                  </span>
                  —
                </span>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="quick-access-heading" className="mt-10">
        <h2
          id="quick-access-heading"
          className="text-sm font-semibold text-ink-100"
        >
          Quick access
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {modules.map((module) => (
            <Link key={module.to} to={module.to} className="group">
              <Card className="h-full transition-colors group-hover:border-surface-600">
                <CardBody className="flex h-full items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/10 text-accent-400 [&>svg]:h-4 [&>svg]:w-4"
                      >
                        {module.icon}
                      </span>
                      <h3 className="text-sm font-semibold text-ink-100">
                        {module.label}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm text-ink-400">
                      {module.description}
                    </p>
                  </div>
                  <ArrowRight
                    aria-hidden
                    className="mt-1 h-4 w-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-100"
                  />
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="activity-heading"
        className="mt-10 rounded-xl border border-dashed border-surface-700 px-6 py-10 text-center"
      >
        <TrendingUp aria-hidden className="mx-auto h-5 w-5 text-ink-400" />
        <h2
          id="activity-heading"
          className="mt-2 text-sm font-semibold text-ink-100"
        >
          Activity
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-400">
          Space reserved for your personal prompt and favorite activity once
          your account is connected.
        </p>
      </section>
    </div>
  );
}
