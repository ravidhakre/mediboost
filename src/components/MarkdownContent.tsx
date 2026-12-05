import Link from "next/link";
import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={keyIdx++} className="font-semibold text-[#073F30]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={keyIdx++} className="italic text-[#535C57]">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith("/")) {
          parts.push(
            <Link
              key={keyIdx++}
              href={href}
              className="font-semibold text-[#F47718] underline decoration-[#F47718]/50 underline-offset-2 hover:text-[#073F30]"
            >
              {label}
            </Link>
          );
        } else {
          parts.push(
            <a
              key={keyIdx++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#F47718] underline underline-offset-2 hover:text-[#073F30]"
            >
              {label}
            </a>
          );
        }
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function MarkdownContent({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listOrdered = false;
  let blockKey = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    if (listOrdered) {
      elements.push(
        <ol
          key={blockKey++}
          className="my-4 list-decimal space-y-2 pl-6 text-sm leading-relaxed text-[#252A27] sm:text-base"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    } else {
      elements.push(
        <ul
          key={blockKey++}
          className="my-4 list-disc space-y-2 pl-6 text-sm leading-relaxed text-[#252A27] marker:text-[#F47718] sm:text-base"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith("## ")) {
      flushList();
      elements.push(
        <h2
          key={blockKey++}
          className="mt-8 border-b border-[#E6DAC6] pb-2 font-serif text-xl font-bold text-[#073F30] first:mt-0 sm:text-2xl"
        >
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      flushList();
      elements.push(
        <h3
          key={blockKey++}
          className="mt-6 font-serif text-lg font-semibold text-[#145B43]"
        >
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("- ")) {
      if (listItems.length > 0 && listOrdered) flushList();
      listOrdered = false;
      listItems.push(line.slice(2));
    } else if (/^\d+\.\s+/.test(line)) {
      if (listItems.length > 0 && !listOrdered) flushList();
      listOrdered = true;
      listItems.push(line.replace(/^\d+\.\s+/, ""));
    } else {
      flushList();
      elements.push(
        <p
          key={blockKey++}
          className="my-3.5 text-sm leading-relaxed text-[#252A27] sm:text-base"
        >
          {renderInline(line)}
        </p>
      );
    }
  }
  flushList();

  return <div className="prose-stamina">{elements}</div>;
}
