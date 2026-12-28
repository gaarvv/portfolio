"use client";

import { useEffect, useRef, useState } from "react";
import { contact, site } from "@/content";

/** For people whose browser has no mail app set up, where a mailto link does nothing. */
export function CopyEmail({ className = "" }: { className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(site.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    timer.current = window.setTimeout(() => setState("idle"), 2500);
  };

  return (
    <>
      <button type="button" className={className} onClick={copy} data-magnetic>
        <span className="pill__fill" aria-hidden="true" />
        <span className="pill__label" data-magnetic-label>
          {state === "copied" ? "Copied" : state === "failed" ? "Select it to copy" : contact.copy}
        </span>
      </button>
      <span className="visually-hidden" role="status">
        {state === "copied" ? "Email address copied" : ""}
      </span>
    </>
  );
}
