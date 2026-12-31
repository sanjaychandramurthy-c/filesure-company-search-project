import { Fragment } from 'react';

interface HighlightTextProps {
  text: string;
  indices?: ReadonlyArray<readonly [number, number]>;
  highlightClassName?: string;
}

export function HighlightText({
  text,
  indices,
  highlightClassName = 'rounded-[3px] bg-indigo-100/90 px-0.5 text-indigo-950 font-semibold',
}: HighlightTextProps) {
  if (!indices || indices.length === 0) {
    return <>{text}</>;
  }

  const parts: Array<{ content: string; highlighted: boolean }> = [];
  let cursor = 0;

  for (const [rawStart, rawEnd] of indices) {
    const start = Math.max(0, rawStart);
    const end = Math.min(text.length - 1, rawEnd);
    if (start > end || start < cursor) continue;

    if (start > cursor) {
      parts.push({ content: text.slice(cursor, start), highlighted: false });
    }
    parts.push({ content: text.slice(start, end + 1), highlighted: true });
    cursor = end + 1;
  }

  if (cursor < text.length) {
    parts.push({ content: text.slice(cursor), highlighted: false });
  }

  if (parts.length === 0) {
    return <>{text}</>;
  }

  return (
    <>
      {parts.map((part, idx) =>
        part.highlighted ? (
          <mark key={idx} className={highlightClassName}>
            {part.content}
          </mark>
        ) : (
          <Fragment key={idx}>{part.content}</Fragment>
        ),
      )}
    </>
  );
}
