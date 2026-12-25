"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content";

/** For people whose browser has no mail app set up, where a mailto link does nothing. */
export function CopyEmail() {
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
      <button type="button" className="button" onClick={copy}>
        {state === "copied" ? "Copied" : state === "failed" ? "Select it above to copy" : "Copy the address"}
      </button>
      <span className="visually-hidden" role="status">
        {state === "copied" ? "Email address copied" : ""}
      </span>
    </>
  );
}
