import { useEffect, useRef, useState } from "react";

const SAID_FOR_MS = 2_000;

/** Copies a text, and tells for a moment that it did. It stays quiet when the browser refuses. */
export function useCopy(text: string, saidFor = SAID_FOR_MS) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), saidFor);
  };
  return { copied, copy };
}
