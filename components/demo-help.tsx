"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const SEEN_KEY = "perks4vish-help-seen";
const DISMISSED_KEY = "perks4vish-intro-dismissed";

export function DemoHelp() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.removeItem(DISMISSED_KEY);
    } catch {
      // Storage can be blocked. The button still opens the panel.
    }
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    if (!seen) {
      setOpen(true);
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch {
        // A blocked write leaves the next load looking like a first visit.
      }
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="demo-help-panel"
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex w-fit items-center gap-2 rounded-md text-base font-medium text-muted hover:text-foreground ${
          open ? "relative z-[60] bg-background text-foreground" : ""
        }`}
      >
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-sm leading-none"
        >
          ?
        </span>
        How this demo works
      </button>
      {open
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/20 px-4 py-8">
              <section
                id="demo-help-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="demo-help-title"
                className="w-full max-w-xl rounded-2xl border border-border bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 id="demo-help-title" className="text-base font-semibold text-foreground">
                    How this demo works
                  </h2>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="shrink-0 text-sm font-medium text-muted hover:text-foreground"
                  >
                    Close
                  </button>
                </div>
                <p className="mt-3 text-sm leading-6 text-foreground">
                  Perks4Vish is a gamified benefits wallet prototype. Your benefit purses show
                  balances, eligible items, and expiry dates, and the insights show where the money
                  went. Healthy habits earn rewards: log sleep to advance your Bunny egg, walk miles
                  to hatch eggs and unlock the Caveman Outfit, and log your flu shot to complete the
                  Knight Costume. This is a prototype with seed data stored in your browser. Nothing
                  connects to a real benefits provider, and Reset demo restores the starting state.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <p className="text-sm font-medium text-foreground">Try this</p>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
                    <li>Log sleep: Bunny egg progress moves one night</li>
                    <li>Mark flu shot done: Knight Costume unlocks with trivia</li>
                    <li>Visit Character: swap clothes, pick a pet target, check the incubator</li>
                  </ul>
                </div>
              </section>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
