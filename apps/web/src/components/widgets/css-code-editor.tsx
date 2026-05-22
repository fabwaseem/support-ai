"use client";

import { useEffect, useMemo, useState } from "react";
import { linter, lintGutter, type Diagnostic } from "@codemirror/lint";
import { EditorView } from "@codemirror/view";
import { vscodeDark, vscodeLight } from "@uiw/codemirror-theme-vscode";
import CodeMirror from "@uiw/react-codemirror";
import { useTheme } from "next-themes";
import { cssEditorExtensions } from "@/lib/css-editor-extensions";
import {
  BLOCKED_CSS_PATTERN,
  validateWidgetCustomCss,
  WIDGET_CSS_MAX_LENGTH,
} from "@/lib/widget-custom-css";
import { cn } from "@/lib/utils";

function issueToDiagnostic(
  view: EditorView,
  issue: {
    message: string;
    line?: number;
    column?: number;
    endLine?: number;
    endColumn?: number;
  },
  severity: Diagnostic["severity"] = "error",
): Diagnostic | null {
  if (issue.line != null && issue.column != null) {
    const startLine = view.state.doc.line(
      Math.min(issue.line, view.state.doc.lines),
    );
    const from = Math.min(
      startLine.to,
      startLine.from + Math.max(0, issue.column - 1),
    );

    let to = from + 1;
    if (issue.endLine != null && issue.endColumn != null) {
      const endLine = view.state.doc.line(
        Math.min(issue.endLine, view.state.doc.lines),
      );
      to = Math.min(endLine.to, endLine.from + Math.max(0, issue.endColumn - 1));
    }

    return {
      from,
      to: Math.max(from + 1, to),
      severity,
      message: issue.message,
    };
  }

  if (issue.message.includes("8000")) {
    const from = WIDGET_CSS_MAX_LENGTH;
    const to = view.state.doc.length;
    if (from < to) {
      return { from, to, severity: "warning", message: issue.message };
    }
  }

  if (BLOCKED_CSS_PATTERN.test(view.state.doc.toString())) {
    const match = view.state.doc.toString().match(BLOCKED_CSS_PATTERN);
    if (match?.index != null) {
      return {
        from: match.index,
        to: match.index + match[0].length,
        severity: "error",
        message: issue.message,
      };
    }
  }

  return {
    from: 0,
    to: Math.min(1, view.state.doc.length),
    severity,
    message: issue.message,
  };
}

function cssLinter(view: EditorView): Diagnostic[] {
  const text = view.state.doc.toString();
  return validateWidgetCustomCss(text)
    .map((issue) => issueToDiagnostic(view, issue))
    .filter((d): d is Diagnostic => d != null);
}

export function CssCodeEditor({
  value,
  onChange,
  onBlur,
  id,
  className,
  minHeight = "220px",
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  id?: string;
  className?: string;
  minHeight?: string;
  error?: string;
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const extensions = useMemo(
    () => [
      ...cssEditorExtensions(),
      EditorView.lineWrapping,
      lintGutter(),
      linter(cssLinter, { delay: 300 }),
    ],
    [],
  );

  const theme =
    mounted && resolvedTheme === "dark" ? vscodeDark : vscodeLight;

  const lintIssues = useMemo(
    () => validateWidgetCustomCss(value),
    [value],
  );

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "border-input bg-background overflow-hidden rounded-lg border shadow-xs ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          (error || lintIssues.length > 0) &&
            "border-destructive/60 focus-within:ring-destructive/30",
          className,
        )}
      >
        <CodeMirror
          id={id}
          value={value}
          height={minHeight}
          minHeight={minHeight}
          theme={theme}
          extensions={extensions}
          onChange={onChange}
          onBlur={onBlur}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: true,
            autocompletion: false,
            bracketMatching: true,
            closeBrackets: true,
          }}
          className="[&_.cm-editor]:outline-none [&_.cm-gutters]:border-r [&_.cm-lintRange-error]:bg-destructive/20 [&_.cm-scroller]:font-mono [&_.cm-scroller]:text-xs"
        />
      </div>
      {error ? (
        <p className="text-destructive text-xs">{error}</p>
      ) : lintIssues[0] ? (
        <p className="text-destructive text-xs">{lintIssues[0].message}</p>
      ) : value.trim() ? (
        <p className="text-muted-foreground text-xs">Valid CSS</p>
      ) : null}
    </div>
  );
}
