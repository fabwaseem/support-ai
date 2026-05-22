import { cssCompletionSource, cssLanguage } from "@codemirror/lang-css";
import {
  autocompletion,
  completionKeymap,
  CompletionContext,
  type Completion,
  type CompletionResult,
  type CompletionSource,
} from "@codemirror/autocomplete";
import { LanguageSupport, syntaxTree } from "@codemirror/language";
import { keymap } from "@codemirror/view";
import { WIDGET_CSS_SELECTORS } from "@/lib/schemas/widget";

const WIDGET_SELECTOR_COMPLETIONS: Completion[] = WIDGET_CSS_SELECTORS.map(
  (row) => ({
    type: "constant",
    label: "id" in row ? row.id : row.class,
    detail: row.desc,
    apply: "id" in row ? row.id : row.class,
  }),
);

function isInPropertyValueContext(context: CompletionContext): boolean {
  const { state, pos } = context;
  const node = syntaxTree(state).resolveInner(pos, -1);

  if (node.name === "ValueName" || node.name === "ArgList") {
    return true;
  }

  const above = node.resolve(pos);
  const before = above.childBefore(pos);

  return before?.name === ":" && above.name === "Declaration";
}

function isInSelectorContext(context: CompletionContext): boolean {
  const { state, pos } = context;
  const node = syntaxTree(state).resolveInner(pos, -1);

  for (let current: typeof node | null = node; current; current = current.parent) {
    if (
      current.name === "Declaration" ||
      current.name === "PropertyName" ||
      current.name === "ValueName" ||
      current.name === "ArgList"
    ) {
      return false;
    }
  }

  if (
    node.name === "TagName" ||
    node.name === "ClassName" ||
    node.name === "Hash" ||
    node.name === "Selector"
  ) {
    return true;
  }

  for (let current: typeof node | null = node; current; current = current.parent) {
    if (current.name === "Selector") {
      return true;
    }
  }

  const line = state.doc.lineAt(pos);
  const beforeCursor = line.text.slice(0, pos - line.from).trimEnd();
  return /[{,]\s*[#.[\w-]*$/.test(beforeCursor);
}

function widgetSelectorCompletions(
  context: CompletionContext,
): CompletionResult | null {
  if (!isInSelectorContext(context)) {
    return null;
  }

  const word = context.matchBefore(/[#.][\w-]*/);
  const typed = context.state.sliceDoc(Math.max(0, context.pos - 1), context.pos);

  if (!word && typed !== "#" && typed !== "." && !context.explicit) {
    return null;
  }

  const from = word?.from ?? (typed === "#" || typed === "." ? context.pos - 1 : context.pos);
  const query = (word?.text ?? typed).toLowerCase();

  const options = WIDGET_SELECTOR_COMPLETIONS.filter((option) =>
    option.label.toLowerCase().startsWith(query),
  );

  if (!options.length) {
    return null;
  }

  return { from, options, validFor: /[#.]?[\w-]*/ };
}

function runCompletionSource(
  source: CompletionSource,
  context: CompletionContext,
): CompletionResult | null {
  const result = source(context);
  return result instanceof Promise ? null : result;
}

function getCssCompletions(context: CompletionContext): CompletionResult | null {
  const effectiveContext = isInPropertyValueContext(context)
    ? new CompletionContext(context.state, context.pos, true, context.view)
    : context;

  return runCompletionSource(cssCompletionSource, effectiveContext);
}

function withoutPseudoClassesInValues(
  context: CompletionContext,
  result: CompletionResult | null,
): CompletionResult | null {
  if (!result || !isInPropertyValueContext(context)) {
    return result;
  }

  const options = result.options.filter((option) => option.type !== "class");
  if (!options.length) {
    return result;
  }

  return { ...result, options };
}

function widgetCssCompletionSource(
  context: CompletionContext,
): CompletionResult | null {
  const widgetSelectors = widgetSelectorCompletions(context);
  const base = withoutPseudoClassesInValues(context, getCssCompletions(context));

  if (widgetSelectors && base) {
    const seen = new Set(base.options.map((option) => option.label));
    const merged = [
      ...widgetSelectors.options.filter((option) => !seen.has(option.label)),
      ...base.options,
    ];

    return {
      from: Math.min(widgetSelectors.from, base.from),
      options: merged,
      validFor: base.validFor ?? widgetSelectors.validFor,
    };
  }

  return widgetSelectors ?? base;
}

export function cssEditorExtensions() {
  return [
    new LanguageSupport(cssLanguage),
    autocompletion({
      override: [widgetCssCompletionSource],
      activateOnTyping: true,
      maxRenderedOptions: 16,
    }),
    keymap.of(completionKeymap),
  ];
}
