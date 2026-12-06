import { Fragment } from "react";
import styles from "./ProjectDetail.module.css";

/**
 * Renders project copy with two kinds of inline links:
 *   [text the reader hovers](https://source.url "Source name")
 *     a source link: hover or keyboard focus shows the source name; clicking opens it.
 *   [text](#gallery-id)
 *     opens that gallery image in the lightbox (needs `onOpenImage`).
 */
const LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|#[\w-]+)(?:\s+"([^"]*)")?\)/g;

interface RichTextProps {
  text: string;
  onOpenImage?: (id: string) => void;
}

export default function RichText({ text, onOpenImage }: RichTextProps) {
  const parts: React.ReactNode[] = [];
  let last = 0;

  for (const m of text.matchAll(LINK)) {
    const [whole, label, href, source] = m;
    const start = m.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));

    if (href.startsWith("#")) {
      const id = href.slice(1);
      // A real inline link (not a <button>), so a long label wraps with the sentence
      // instead of jumping to a line of its own.
      parts.push(
        onOpenImage ? (
          <a
            key={start}
            href={`#${id}`}
            className={styles.imageLink}
            aria-haspopup="dialog"
            onClick={(e) => {
              e.preventDefault();
              onOpenImage(id);
            }}
          >
            {label}
          </a>
        ) : (
          label
        ),
      );
    } else {
      parts.push(
        <a
          key={start}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.cite}
          data-source={source || undefined}
          aria-label={source ? `${label} (source: ${source}, opens in a new tab)` : undefined}
        >
          {label}
        </a>,
      );
    }
    last = start + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));

  return <Fragment>{parts}</Fragment>;
}
