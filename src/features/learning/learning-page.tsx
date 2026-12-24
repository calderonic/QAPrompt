import { BookOpen,GraduationCap, Lightbulb, ListChecks, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader } from "../../components/ui/page-header";
import { Card, CardBody } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";

const topics: { title: string; description: string; icon: ReactNode; tag: string }[] = [
  {
    title: "Requirements Analysis",
    description: "Turn requirements into testable conditions and questions.",
    icon: <Lightbulb aria-hidden />,
    tag: "Coming soon",
  },
  {
    title: "Bug Reporting with Jira",
    description: "Write clear, reproducible bug reports engineers can act on.",
    icon: <ListChecks aria-hidden />,
    tag: "Coming soon",
  },
  {
    title: "Test Case Design",
    description: "Structure coverage with consistent, reviewable test cases.",
    icon: <ShieldCheck aria-hidden />,
    tag: "Coming soon",
  },
];

export default function LearningPage() {
  return (
    <div>
      <PageHeader
        title="Learning Center"
        description="Short, practical topics to sharpen your QA skills alongside the prompt library."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic) => (
          <Card key={topic.title} className="h-full">
            <CardBody className="flex h-full flex-col">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/10 text-accent-400 [&>svg]:h-4 [&>svg]:w-4">
                {topic.icon}
              </span>
              <h2 className="mt-3 text-sm font-semibold text-ink-100">
                {topic.title}
              </h2>
              <p className="mt-1 flex-1 text-sm text-ink-400">
                {topic.description}
              </p>
              <div className="mt-4">
                <Badge>{topic.tag}</Badge>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="mt-10 flex items-center gap-3 rounded-xl border border-dashed border-surface-700 px-6 py-8">
        <GraduationCap aria-hidden className="h-5 w-5 shrink-0 text-ink-400" />
        <p className="text-sm text-ink-400">
          More learning topics will appear here as the Learning Center grows.
        </p>
      </div>

      <p className="mt-6 flex items-center gap-2 text-xs text-ink-400">
        <BookOpen aria-hidden className="h-3.5 w-3.5" />
        Learning content is authored with the app and updated over time.
      </p>
    </div>
  );
}
