import { Fragment, type CSSProperties, type ElementType } from "react";

type Props = {
  text: string;
  as?: ElementType;
  id?: string;
  className?: string;
};

/**
 * A heading whose words rise out of a mask when it scrolls into view (the
 * scroll engine adds `is-in`). The full text is there for screen readers,
 * search and copying, and without scripts or with reduced motion the heading
 * simply sits still.
 */
export function Reveal({ text, as: Tag = "h2", id, className }: Props) {
  const words = text.split(" ");
  return (
    <Tag id={id} className={className} data-reveal>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={i}>
            <span className="reveal-word">
              <span style={{ "--i": i } as CSSProperties}>{word}</span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
