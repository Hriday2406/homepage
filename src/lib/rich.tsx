import { Fragment } from "react";

type RichProps = {
  /** Text where *words in asterisks* get the italic serif accent. */
  text: string;
  /** Wrap each word for the scroll reveal (the parent needs data-split). */
  split?: boolean;
  accentClassName?: string;
};

function words(text: string, split: boolean) {
  if (!split) return text;
  return text.split(/(\s+)/).map((token, i) =>
    /^\s+$/.test(token) || token === "" ? (
      <Fragment key={i}>{token}</Fragment>
    ) : (
      <span key={i} className="word-mask">
        <span className="word">{token}</span>
      </span>
    ),
  );
}

export function Rich({ text, split = false, accentClassName = "accent-serif text-act" }: RichProps) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const isAccent = part.length > 2 && part.startsWith("*") && part.endsWith("*");
        const content = isAccent ? part.slice(1, -1) : part;
        return isAccent ? (
          <span key={i} className={accentClassName}>
            {words(content, split)}
          </span>
        ) : (
          <Fragment key={i}>{words(content, split)}</Fragment>
        );
      })}
    </>
  );
}

/** Plain text version of a heading, for aria-labels and metadata. */
export function plain(text: string) {
  return text.replace(/\*/g, "");
}
