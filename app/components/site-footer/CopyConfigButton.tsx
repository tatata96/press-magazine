"use client";

import { useEffect, useRef, useState } from "react";

type CopyStatus = "idle" | "copied" | "failed";

type CopyConfigButtonProps = {
  /** Which control panel the settings come from; included so a pasted config says where it belongs. */
  source: string;
  values: object;
  className?: string;
};

// A review tool: copies a panel's current settings as JSON, to paste into a
// message or ticket so a chosen configuration can be applied exactly.
export default function CopyConfigButton({
  source,
  values,
  className,
}: CopyConfigButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);

    try {
      await navigator.clipboard.writeText(
        JSON.stringify({ source, ...values }, null, 2),
      );
      setStatus("copied");
    } catch {
      // The clipboard needs a secure context and permission; say so rather than
      // appearing to have copied.
      setStatus("failed");
    }

    timer.current = setTimeout(() => setStatus("idle"), 1500);
  }

  return (
    <button type="button" className={className} onClick={copy}>
      {status === "copied"
        ? "Copied"
        : status === "failed"
          ? "Copy failed"
          : "Copy config"}
    </button>
  );
}
