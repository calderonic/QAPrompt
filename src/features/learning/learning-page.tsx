import { useState, type ReactNode } from "react";
import {
  ArrowUp,
  BookOpen,
  Check,
  ExternalLink,
  FolderOpen,
  Layers,
  LayoutDashboard,
  Library,
  Lightbulb,
  ListChecks,
  Lock,
  Mail,
  Quote,
  Shapes,
  Sparkles,
  Star,
  Target,
  Telescope,
  Users,
  X,
} from "lucide-react";
import { PageHeader } from "../../components/ui/page-header";
import { Card, CardBody } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";

const GITHUB_PROFILE = "https://github.com/calderonic";
const GITHUB_REPO = "https://github.com/calderonic/QAPrompt";
const LINKEDIN = "https://www.linkedin.com/in/alejandrodev2019/";
const CREATOR_EMAIL = "mailto:alexis_calderon@epam.com";
const GITHUB_AVATAR = "https://github.com/calderonic.png";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "essentials", label: "Essentials" },
  { id: "features", label: "Features" },
  { id: "about", label: "About" },
  { id: "roadmap", label: "Roadmap" },
];

const highlights = [
  { label: "Quality QA Prompts", icon: <Sparkles aria-hidden className="h-4 w-4" /> },
  { label: "Organized Prompt Management", icon: <FolderOpen aria-hidden className="h-4 w-4" /> },
  { label: "Reusable Knowledge", icon: <Layers aria-hidden className="h-4 w-4" /> },
];

const principles = [
  {
    icon: <Lightbulb aria-hidden className="h-4 w-4" />,
    title: "Define a Role",
    explanation: "Tell AI which professional perspective to adopt.",
    example: "Act as a Senior QA Engineer.",
  },
  {
    icon: <BookOpen aria-hidden className="h-4 w-4" />,
    title: "Provide Context",
    explanation: "Explain the application, functionality, and relevant technical details.",
    example: "The application is an e-commerce website with a checkout process.",
  },
  {
    icon: <Target aria-hidden className="h-4 w-4" />,
    title: "Be Specific",
    explanation: "Define exactly what AI should accomplish.",
    example: "Identify positive, negative, and boundary test scenarios.",
  },
  {
    icon: <Lock aria-hidden className="h-4 w-4" />,
    title: "Set Constraints",
    explanation: "Establish rules, limitations, and things AI must not assume.",
    example: "Do not invent requirements or expected results.",
  },
  {
    icon: <ListChecks aria-hidden className="h-4 w-4" />,
    title: "Define Expected Output",
    explanation: "Specify how the response should be organized.",
    example: "Return test cases in a structured table.",
  },
  {
    icon: <Check aria-hidden className="h-4 w-4" />,
    title: "Verify Results",
    explanation: "Review AI-generated information against actual requirements and evidence.",
    example: "Validate every expected result before using the generated test cases.",
  },
];

const features = [
  {
    icon: <Library aria-hidden className="h-4 w-4" />,
    title: "QA Prompt Library",
    description: "Discover predefined, reusable prompts designed for practical QA activities.",
    solved: "Finding useful, standardized QA prompts instead of starting from scratch.",
  },
  {
    icon: <FolderOpen aria-hidden className="h-4 w-4" />,
    title: "My Prompts",
    description: "Create, edit, organize, and manage personal prompts.",
    solved: "Keeping valuable personal prompting knowledge centralized and reusable.",
  },
  {
    icon: <Shapes aria-hidden className="h-4 w-4" />,
    title: "Folder Management",
    description: "Organize prompts into meaningful collections.",
    solved: "Avoiding scattered prompts and making information easier to find.",
  },
  {
    icon: <Star aria-hidden className="h-4 w-4" />,
    title: "Favorites",
    description: "Save frequently used prompts for quick access.",
    solved: "Reducing time spent searching for useful prompts.",
  },
  {
    icon: <LayoutDashboard aria-hidden className="h-4 w-4" />,
    title: "Dashboard",
    description: "Access the main prompt workspace and application activities.",
    solved: "Providing a centralized starting point for managing QA prompts.",
  },
];

const roadmap = [
  {
    number: "01",
    title: "Shared Prompt Library",
    description: "Enable users to contribute, discover, and share valuable QA prompts with the community.",
  },
  {
    number: "02",
    title: "Project-Based Prompt Collections",
    description: "Allow users to create specialized prompt collections for individual projects, applications, or QA environments.",
    example:
      "A banking project could have its own organized collection containing: API Testing, Selenium Automation, Test Case Generation, Jira Bug Reporting, and Regression Testing.",
  },
  {
    number: "03",
    title: "Team Collaboration",
    description: "Allow users to share project-specific prompt collections with teammates, establishing consistent QA prompting standards across teams.",
  },
  {
    number: "04",
    title: "Community Contributions",
    description: "Allow QA Engineers to suggest, submit, and improve professional prompt templates, encouraging knowledge sharing and continuous improvement.",
  },
];

function SectionAnchor({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-surface-800 pt-10 mt-10 first:border-t-0 first:mt-0 first:pt-0">
      {children}
    </section>
  );
}

function GuideSectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      <span className="text-xs font-semibold tracking-wide text-accent-400 uppercase">
        {eyebrow}
      </span>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink-100 sm:text-2xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-2 text-sm text-ink-400">{description}</p>
      ) : null}
    </div>
  );
}

/** Pure CSS/HTML hero illustration: a small floating prompt workspace. */
function HeroIllustration() {
  return (
    <div
      aria-hidden
      className="relative mx-auto hidden w-full max-w-sm md:block"
    >
      <div className="absolute -inset-6 rounded-2xl bg-accent-500/5 blur-2xl" />
      <div className="relative space-y-3 rounded-xl border border-surface-800 bg-surface-900 p-5 shadow-xl shadow-black/30">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-danger-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-success-500/70" />
        </div>
        <div className="space-y-2 rounded-lg border border-surface-700 bg-surface-950 p-3">
          <div className="h-1.5 w-3/4 rounded-full bg-accent-500/60" />
          <div className="h-1.5 w-1/2 rounded-full bg-surface-700" />
          <div className="h-1.5 w-5/6 rounded-full bg-surface-700" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2 rounded-lg border border-surface-700 bg-surface-950 p-3">
            <div className="h-1.5 w-2/3 rounded-full bg-accent-500/40" />
            <div className="h-1.5 w-full rounded-full bg-surface-700" />
            <div className="h-1.5 w-4/5 rounded-full bg-surface-700" />
          </div>
          <div className="space-y-2 rounded-lg border border-surface-700 bg-surface-950 p-3">
            <div className="h-1.5 w-1/2 rounded-full bg-accent-500/40" />
            <div className="h-1.5 w-3/4 rounded-full bg-surface-700" />
            <div className="h-1.5 w-2/3 rounded-full bg-surface-700" />
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-accent-500/30 bg-accent-500/10 p-3">
          <Sparkles aria-hidden className="h-3.5 w-3.5 text-accent-400" />
          <div className="h-1.5 flex-1 rounded-full bg-accent-500/40" />
        </div>
      </div>
    </div>
  );
}

export default function LearningPage() {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <div className="space-y-10 pb-16">
      <PageHeader
        title="Guide & About"
        description="How to write better QA prompts, what QAPrompt offers, and the story behind the project."
      />

      {/* In-page navigation */}
      <nav
        aria-label="Guide sections"
        className="sticky top-14 z-20 -mx-4 flex gap-2 overflow-x-auto border-y border-surface-800 bg-surface-950/90 px-4 py-2.5 backdrop-blur md:-mx-8 md:px-8"
      >
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-ink-400 transition-colors hover:bg-surface-800 hover:text-ink-100"
          >
            {section.label}
          </a>
        ))}
        <a
          href="#top"
          className="ml-auto shrink-0 rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-surface-800 hover:text-ink-100"
          aria-label="Back to top"
        >
          <ArrowUp aria-hidden className="h-4 w-4" />
        </a>
      </nav>

      {/* SECTION 1 — Hero / Introduction */}
      <SectionAnchor id="overview">
        <div id="top" className="grid items-center gap-10 md:grid-cols-2">
          <div className="guide-fade-up">
            <Badge>QAPrompt · Product Guide</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink-100 sm:text-4xl">
              Better Prompts.{" "}
              <span className="text-accent-400">Better QA.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm text-ink-300 sm:text-base">
              QAPrompt helps QA Engineers discover, organize, create, and reuse
              high-quality prompts for everyday software testing activities.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {highlights.map((highlight) => (
                <li
                  key={highlight.label}
                  className="flex items-center gap-2 rounded-lg border border-surface-700 bg-surface-900 px-3 py-2 text-xs font-medium text-ink-300"
                >
                  <span className="text-accent-400">{highlight.icon}</span>
                  {highlight.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="guide-fade-up guide-delay-1">
            <HeroIllustration />
          </div>
        </div>
      </SectionAnchor>

      {/* SECTION 2 — Prompt Engineering Essentials */}
      <SectionAnchor id="essentials">
        <GuideSectionHeading
          eyebrow="Prompt Engineering Essentials"
          title="Write Better Prompts. Get Better Results."
          description="Six simple principles for creating clearer, more effective prompts with AI."
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {principles.map((principle, index) => (
            <Card key={principle.title} className="h-full">
              <CardBody className="flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/10 text-accent-400 [&>svg]:h-4 [&>svg]:w-4">
                    {principle.icon}
                  </span>
                  <span className="text-xs font-semibold text-surface-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-ink-100">
                  {principle.title}
                </h3>
                <p className="mt-1 flex-1 text-sm text-ink-400">
                  {principle.explanation}
                </p>
                <p className="mt-3 rounded-lg border border-surface-800 bg-surface-950 p-2.5 font-mono text-xs text-accent-300">
                  {principle.example}
                </p>
              </CardBody>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-danger-500/30 bg-danger-500/5 p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-danger-500/15 text-danger-500">
                <X aria-hidden className="h-3 w-3" />
              </span>
              <span className="text-xs font-semibold tracking-wide text-danger-500 uppercase">
                Weak prompt
              </span>
            </div>
            <p className="mt-3 font-mono text-sm text-ink-300">
              "Create test cases for login."
            </p>
          </div>
          <div className="rounded-xl border border-success-500/30 bg-success-500/5 p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success-500/15 text-success-500">
                <Check aria-hidden className="h-3 w-3" />
              </span>
              <span className="text-xs font-semibold tracking-wide text-success-500 uppercase">
                Improved prompt
              </span>
            </div>
            <p className="mt-3 font-mono text-sm text-ink-300">
              "Act as a Manual QA Engineer. Generate positive, negative, and
              boundary test cases for the login functionality. Include
              preconditions, steps, and expected results in a structured table.
              Do not invent application requirements."
            </p>
          </div>
        </div>
      </SectionAnchor>

      {/* SECTION 3 — What QAPrompt Offers */}
      <SectionAnchor id="features">
        <GuideSectionHeading
          eyebrow="What QAPrompt Offers"
          title="Everything You Need to Manage Your QA Prompts."
          description="One organized workspace to discover, create, manage, and reuse valuable QA knowledge."
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="h-full">
              <CardBody className="flex h-full flex-col">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/10 text-accent-400 [&>svg]:h-4 [&>svg]:w-4">
                  {feature.icon}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-ink-100">
                  {feature.title}
                </h3>
                <p className="mt-1 flex-1 text-sm text-ink-400">
                  {feature.description}
                </p>
                <p className="mt-3 border-t border-surface-800 pt-3 text-xs text-ink-400">
                  <span className="font-semibold text-ink-300">
                    Problem solved:{" "}
                  </span>
                  {feature.solved}
                </p>
              </CardBody>
            </Card>
          ))}
        </div>
      </SectionAnchor>

      {/* SECTION 4 — About, Creator & Vision */}
      <SectionAnchor id="about">
        <GuideSectionHeading
          eyebrow="About QAPrompt"
          title="Built by a QA Engineer, for the QA Community."
        />
        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          <Card className="guide-fade-up lg:col-span-2">
            <CardBody className="flex h-full flex-col items-center text-center">
              {avatarFailed ? (
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent-500/10 text-accent-400">
                  <Sparkles aria-hidden className="h-8 w-8" />
                </span>
              ) : (
                <img
                  src={GITHUB_AVATAR}
                  alt="Alexis Calderon's GitHub avatar"
                  width={80}
                  height={80}
                  onError={() => setAvatarFailed(true)}
                  className="h-20 w-20 rounded-full border-2 border-accent-500/30"
                />
              )}
              <h3 className="mt-4 text-base font-semibold text-ink-100">
                Alexis Calderon
              </h3>
              <p className="mt-1 text-sm text-ink-400">
                QA Engineer | Creator of QAPrompt
              </p>
              <Badge>A1QA</Badge>
              <p className="mt-3 text-xs text-ink-400">
                QAPrompt was developed by Alexis Calderon in his professional QA
                context at A1QA. The application is an independent community
                project.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <a href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
                  <Button variant="secondary" size="sm">
                    <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                    GitHub
                  </Button>
                </a>
                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                  <Button variant="secondary" size="sm">
                    <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                    LinkedIn
                  </Button>
                </a>
                <a href={GITHUB_REPO} target="_blank" rel="noopener noreferrer">
                  <Button variant="secondary" size="sm">
                    <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                    Repository
                  </Button>
                </a>
              </div>
            </CardBody>
          </Card>

          <div className="space-y-4 lg:col-span-3">
            <Card>
              <CardBody>
                <div className="flex items-center gap-2">
                  <Quote aria-hidden className="h-4 w-4 text-accent-400" />
                  <h3 className="text-sm font-semibold text-ink-100">
                    Our Mission
                  </h3>
                </div>
                <p className="mt-2 text-sm text-ink-300">
                  Make high-quality QA prompts easier to discover, organize,
                  reuse, and share.
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <div className="flex items-center gap-2">
                  <Telescope aria-hidden className="h-4 w-4 text-accent-400" />
                  <h3 className="text-sm font-semibold text-ink-100">
                    Our Vision
                  </h3>
                </div>
                <p className="mt-2 text-sm text-ink-300">
                  Build a growing QA community where valuable prompting
                  knowledge becomes a shared resource, helping QA Engineers
                  improve consistency, productivity, and collaboration.
                </p>
              </CardBody>
            </Card>
          </div>
        </div>
      </SectionAnchor>

      {/* SECTION 5 — Roadmap & Community */}
      <SectionAnchor id="roadmap">
        <GuideSectionHeading
          eyebrow="Roadmap & Community"
          title="Growing Together. Building Better QA Workflows."
          description="QAPrompt is an evolving project. The next steps focus on making QA knowledge more reusable, collaborative, and project-oriented."
        />
        <ol className="mt-6 space-y-4">
          {roadmap.map((item) => (
            <li key={item.number}>
              <Card>
                <CardBody className="flex gap-4">
                  <span className="text-lg font-bold text-accent-500/50">
                    {item.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-ink-100">
                        {item.title}
                      </h3>
                      <Badge>Planned</Badge>
                    </div>
                    <p className="mt-1.5 text-sm text-ink-400">
                      {item.description}
                    </p>
                    {item.example ? (
                      <p className="mt-2 rounded-lg border border-surface-800 bg-surface-950 p-3 text-xs text-ink-400">
                        {item.example}
                      </p>
                    ) : null}
                  </div>
                </CardBody>
              </Card>
            </li>
          ))}
        </ol>

        <div className="guide-fade-up mt-8 rounded-xl border border-accent-500/25 bg-accent-500/5 p-6 text-center sm:p-8">
          <Users aria-hidden className="mx-auto h-5 w-5 text-accent-400" />
          <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink-100">
            Have an Idea? Let's Build Something Better.
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm text-ink-300">
            QAPrompt grows through ideas, feedback, and contributions from the
            QA community. Have a useful QA prompt, an improvement suggestion, or
            an idea for a future feature? I'd love to hear from you.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <a href={CREATOR_EMAIL}>
              <Button>
                <Mail aria-hidden className="h-4 w-4" />
                Contact the Creator
              </Button>
            </a>
            <a href={GITHUB_REPO} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary">
                <ExternalLink aria-hidden className="h-4 w-4" />
                Explore the Repository
              </Button>
            </a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary">
                <ExternalLink aria-hidden className="h-4 w-4" />
                Connect on LinkedIn
              </Button>
            </a>
          </div>
          <p className="mt-5 text-xs font-medium tracking-wide text-ink-400">
            Better prompts. Shared knowledge. Stronger QA community.
          </p>
        </div>
      </SectionAnchor>
    </div>
  );
}
