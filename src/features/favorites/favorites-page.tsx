import { Star } from "lucide-react";
import { PageHeader } from "../../components/ui/page-header";
import { EmptyState } from "../../components/ui/empty-state";

export default function FavoritesPage() {
  return (
    <div>
      <PageHeader
        title="Favorites"
        description="Prompts you starred, from the library or your own collection."
      />

      <div className="mt-8">
        <EmptyState
          icon={<Star aria-hidden className="h-6 w-6" />}
          title="No favorites yet"
          description="Star a prompt in the QA Prompt Library or in My Prompts and it will show up here for quick access."
        />
      </div>
    </div>
  );
}
