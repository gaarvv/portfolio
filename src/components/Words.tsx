/**
 * Text split into words, each in its own mask, so a heading can rise into
 * view a word at a time (see `[data-reveal]` in globals.css and Motion). The
 * words stay ordinary text: they read, copy and wrap as one sentence.
 */
export function Words({ text, start = 0 }: { text: string; start?: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="word">
        <span className="word__in" style={{ "--i": start + i } as React.CSSProperties}>
          {word}
        </span>
      </span>
      {" "}
    </span>
  ));
}
