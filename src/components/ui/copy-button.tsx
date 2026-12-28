import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "./button";
import { ErrorMessage } from "./error-message";

interface CopyButtonProps {
  content: string;
  label?: string;
}

export function CopyButton({ content, label = "Copy prompt" }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setState("copied");
    } catch {
      setState("error");
    }
    window.setTimeout(() => setState("idle"), 2000);
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <Button onClick={handleCopy}>
        {state === "copied" ? (
          <>
            <Check aria-hidden className="h-4 w-4" />
            Copied
          </>
        ) : (
          <>
            <Copy aria-hidden className="h-4 w-4" />
            {label}
          </>
        )}
      </Button>
      {state === "error" ? (
        <ErrorMessage message="Copying failed. Select the text and copy it manually." />
      ) : null}
    </div>
  );
}
