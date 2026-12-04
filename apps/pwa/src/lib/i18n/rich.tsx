import { Fragment, type ReactNode } from "react";
import { splitTemplate } from "@wattlyzer/i18n";

// Renders a message whose `{slot}` placeholders carry rich content (the
// emphasised display words, the bold button names in the install guides).
// Keeping the slots in the message means a translation can put the emphasis
// wherever its grammar needs it instead of following the English order.
export function richParts(
  template: string,
  nodes: Record<string, ReactNode>,
): ReactNode[] {
  return splitTemplate(template).map((part, index) =>
    part.type === "text" ? (
      <Fragment key={index}>{part.value}</Fragment>
    ) : (
      <Fragment key={index}>{nodes[part.name]}</Fragment>
    ),
  );
}

// The emphasis used inside translated headlines, normally as the node filling
// a `{slot}` above. The PWA has a single typeface, so emphasis is a lighter
// tone of the same weight rather than an italic cut.
export function Em({
  children,
  opacity,
}: {
  children: ReactNode;
  opacity?: number;
}) {
  return (
    <span style={{ opacity: opacity ?? 0.55 }}>
      {children}
    </span>
  );
}
