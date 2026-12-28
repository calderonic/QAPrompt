import { Star } from "lucide-react";
import { Button } from "../../components/ui/button";

interface FavoriteButtonProps {
  favorited: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

export function FavoriteButton({
  favorited,
  disabled,
  onToggle,
}: FavoriteButtonProps) {
  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={favorited}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
    >
      <Star
        aria-hidden
        className={`h-4 w-4 ${favorited ? "fill-warning-500 text-warning-500" : ""}`}
      />
      {favorited ? "Favorited" : "Favorite"}
    </Button>
  );
}
