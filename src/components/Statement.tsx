import { Fragment } from "react";
import { statement } from "@/content";

/** One large sentence that lights up word by word as it crosses the screen (see ScrollEngine). */
export function Statement() {
  const words = statement.split(" ");
  return (
    <section id="statement" className="statement" data-stage="1">
      <p className="statement__text" data-statement>
        {words.map((word, i) => (
          <Fragment key={i}>
            <span data-word>{word}</span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </p>
    </section>
  );
}
