"use client";

import { resetDemo } from "@/components/activity-store";

export function ResetDemoButton({ onReset }: { onReset?: () => void }) {
  return (
    <footer className="border-t border-border pt-6">
      <button
        type="button"
        onClick={() => {
          resetDemo();
          onReset?.();
        }}
        className="rounded-full border border-border px-3 py-1 text-sm font-medium text-muted hover:text-foreground"
      >
        Reset demo
      </button>
    </footer>
  );
}
