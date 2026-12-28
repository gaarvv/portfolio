"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content";

const format = new Intl.DateTimeFormat("en-IN", {
  timeZone: site.timeZone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** Ticks once a minute, on the minute. */
function subscribe(update: () => void) {
  let timer = 0;
  const next = () => {
    timer = window.setTimeout(
      () => {
        update();
        next();
      },
      60_000 - (Date.now() % 60_000) + 50,
    );
  };
  next();
  return () => window.clearTimeout(timer);
}

const now = () => format.format(Date.now());

/** Garv's time now, so a client knows whether he's awake. Before scripts run it says his time zone. */
export function LocalTime() {
  const time = useSyncExternalStore(subscribe, now, () => null);
  return <span className="local-time">{time ? `${time.toUpperCase()} IST` : "India, UTC+5:30"}</span>;
}
