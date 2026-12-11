import { Fragment } from "react";

type RichProps = {
  /** Text where *words in asterisks* get the italic serif accent. */
  text: string;
  accentClassName?: string;
};

export function Rich({ text, accentClassName = "accent-serif text-act" }: RichProps) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const isAccent = part.length > 2 && part.startsWith("*") && part.endsWith("*");
        return isAccent ? (
          <span key={i} className={accentClassName}>
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        );
      })}
    </>
  );
}

/** Plain text version of a heading, for aria-labels and metadata. */
export function plain(text: string) {
  return text.replace(/\*/g, "");
}
