import postcss, { type CssSyntaxError } from "postcss";

export const WIDGET_CSS_MAX_LENGTH = 8000;

export const BLOCKED_CSS_PATTERN =
  /@import|javascript:|expression\s*\(|behavior\s*:|binding\s*:|<\/style|<script/i;

export type CssValidationIssue = {
  message: string;
  line?: number;
  column?: number;
  endLine?: number;
  endColumn?: number;
};

function syntaxIssue(error: CssSyntaxError): CssValidationIssue {
  return {
    message: error.reason,
    line: error.line,
    column: error.column,
    endLine: error.endLine,
    endColumn: error.endColumn,
  };
}

export function validateWidgetCustomCss(css: string): CssValidationIssue[] {
  const issues: CssValidationIssue[] = [];
  const text = css ?? "";

  if (text.length > WIDGET_CSS_MAX_LENGTH) {
    issues.push({
      message: `CSS must be ${WIDGET_CSS_MAX_LENGTH} characters or less`,
    });
  }

  if (BLOCKED_CSS_PATTERN.test(text)) {
    issues.push({
      message:
        "Forbidden CSS: @import, javascript:, expression(), or script tags are not allowed",
    });
  }

  if (!text.trim()) {
    return issues;
  }

  try {
    postcss.parse(text);
  } catch (error) {
    if (error instanceof Error && "reason" in error) {
      issues.push(syntaxIssue(error as CssSyntaxError));
    } else {
      issues.push({ message: "Invalid CSS syntax" });
    }
  }

  return issues;
}
