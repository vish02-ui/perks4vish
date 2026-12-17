"use client";

import { resetDemo } from "@/components/activity-store";

export function ResetDemoButton({ onReset }: { onReset?: () => void }) {
  return (
    <footer className="flex flex-col gap-4 border-t border-border pt-6">
      <button
        type="button"
        onClick={() => {
          resetDemo();
          onReset?.();
        }}
        className="w-fit rounded-full border border-border px-3 py-1 text-sm font-medium text-muted hover:text-foreground"
      >
        Reset demo
      </button>
      <p className="text-xs text-muted">
        Perks4Vish prototype · seed data · built with Cursor/Grok Build
      </p>
    </footer>
  );
}
