import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { DropdownMenu, DropdownMenuItem } from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { useAuth } from "../../lib/auth-context";
import { signOut } from "../../lib/auth-service";
import { ErrorMessage } from "../ui/error-message";

export function AccountMenu() {
  const { user, signOut: clearAuthState } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    setError(null);
    setSigningOut(true);
    try {
      await signOut();
      await clearAuthState();
      navigate("/login", { replace: true });
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not sign out. Please try again.",
      );
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <DropdownMenu
        trigger={
          <Button variant="ghost" size="sm" aria-label="Account menu">
            <UserRound aria-hidden className="h-4 w-4" />
            <span className="hidden sm:inline">{user?.email ?? "Account"}</span>
            <ChevronDown aria-hidden className="h-3.5 w-3.5" />
          </Button>
        }
      >
        <DropdownMenuItem onSelect={handleSignOut}>
          <span className="flex items-center gap-2">
            <LogOut aria-hidden className="h-3.5 w-3.5" />
            {signingOut ? "Signing out…" : "Sign out"}
          </span>
        </DropdownMenuItem>
      </DropdownMenu>
      {error ? <ErrorMessage message={error} /> : null}
    </div>
  );
}
