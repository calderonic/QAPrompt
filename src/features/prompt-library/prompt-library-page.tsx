import { useState } from "react";
import { Filter, ListFilter } from "lucide-react";
import { PageHeader } from "../../components/ui/page-header";
import { SearchInput } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Card, CardBody } from "../../components/ui/card";
import { PromptDetailsDialog } from "./prompt-details-dialog";
import { PROMPT_CATEGORIES } from "../../data/prompt-categories";

export default function PromptLibraryPage() {
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <div>
      <PageHeader
        title="QA Prompt Library"
        description="Browse predefined prompts for common QA work. Copy any prompt and use it in your favorite AI tool."
      />

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full max-w-md">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search prompts…"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-xs text-ink-400 sm:flex">
            <Filter aria-hidden className="h-3.5 w-3.5" />
            Category
          </span>
          <Button
            size="sm"
            variant={selectedCategoryId === null ? "primary" : "secondary"}
            onClick={() => setSelectedCategoryId(null)}
          >
            All
          </Button>
          {PROMPT_CATEGORIES.map((category) => (
            <Button
              key={category.id}
              size="sm"
              variant={
                selectedCategoryId === category.id ? "primary" : "secondary"
              }
              onClick={() => setSelectedCategoryId(category.id)}
            >
              {category.shortName}
            </Button>
          ))}
        </div>
      </div>

      <section aria-label="Predefined prompts" className="mt-8">
        <Card>
          <CardBody className="flex items-center gap-3">
            <ListFilter aria-hidden className="h-4 w-4 text-ink-400" />
            <p className="text-sm text-ink-400">
              Predefined prompts will appear here in an upcoming update.
            </p>
          </CardBody>
        </Card>
      </section>

      <PromptDetailsDialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
      >
        <p className="text-sm text-ink-400">
          The prompt detail view will show the full prompt text with copy and
          save actions once the prompt library is populated.
        </p>
      </PromptDetailsDialog>
    </div>
  );
}
