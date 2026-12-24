import { useState } from "react";
import { ChevronDown, Folder, FolderOpen, Plus } from "lucide-react";
import { PageHeader } from "../../components/ui/page-header";
import { SearchInput } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Card, CardBody } from "../../components/ui/card";
import { Dialog } from "../../components/ui/dialog";

export default function MyPromptsPage() {
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);

  return (
    <div>
      <PageHeader
        title="My Prompts"
        description="Your personal prompt collection. Organize prompts into folders and edit them any time."
        actions={
          <Button onClick={() => setEditorOpen(true)}>
            <Plus aria-hidden className="h-4 w-4" />
            New prompt
          </Button>
        }
      />

      <div className="mt-8 flex flex-col gap-4 lg:flex-row">
        {/* Folder navigation */}
        <aside
          aria-label="Folders"
          className="shrink-0 lg:w-56"
        >
          <div className="rounded-xl border border-surface-800 bg-surface-900 p-3">
            <div className="flex items-center justify-between px-2 pb-2">
              <span className="text-xs font-semibold tracking-wide text-ink-400 uppercase">
                Folders
              </span>
              <Button variant="ghost" size="sm" aria-label="New folder">
                <Plus aria-hidden className="h-3.5 w-3.5" />
              </Button>
            </div>
            <ul className="space-y-1">
              <li>
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-accent-300 transition-colors hover:bg-surface-800"
                >
                  <FolderOpen aria-hidden className="h-4 w-4" />
                  All prompts
                </button>
              </li>
              <li className="px-2 py-1.5 text-xs text-ink-400">
                Folders you create will appear here.
              </li>
            </ul>
          </div>
        </aside>

        {/* Prompt list area */}
        <div className="min-w-0 flex-1">
          <div className="max-w-md">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search my prompts…"
            />
          </div>
          <Card className="mt-4">
            <CardBody className="flex items-center gap-3">
              <Folder aria-hidden className="h-4 w-4 text-ink-400" />
              <p className="text-sm text-ink-400">
                Your saved prompts will appear here once your account is
                connected.
              </p>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Future prompt editor */}
      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title="New prompt"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button disabled>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-400">
            The prompt editor will be connected to your account in an upcoming
            update. Saving is disabled for now.
          </p>
          <div className="space-y-2 opacity-60">
            <div className="h-10 rounded-lg border border-surface-700 bg-surface-900 px-3 text-sm leading-10 text-ink-400">
              Prompt title
            </div>
            <div className="h-24 rounded-lg border border-surface-700 bg-surface-900 px-3 py-2 text-sm text-ink-400">
              Prompt content
            </div>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-ink-400">
            <ChevronDown aria-hidden className="h-3.5 w-3.5" />
            A folder selector will appear here once folders exist.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
