"use client";

import { useState } from "react";
import { Check, Copy } from "@/lib/icons";
import { Button } from "@/components/ui/button";

export function CodeSnippet({
  code,
  language = "html",
}: {
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="relative">
      <pre className="bg-foreground text-background overflow-x-auto rounded-md p-4 text-sm">
        <code className={`language-${language}`}>{code}</code>
      </pre>
      <Button
        size="sm"
        variant="secondary"
        className="absolute top-2 right-2"
        onClick={copy}
      >
        {copied ? (
          <Check className="mr-1 size-4" />
        ) : (
          <Copy className="mr-1 size-4" />
        )}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}
