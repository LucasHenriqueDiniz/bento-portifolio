import { useEffect, useState } from "react";

// The addresses of a preview and of the computer it is made on, never the site's.
const isPreview = () => /(\.pages\.dev|^localhost|^127\.0\.0\.1|^192\.168\.[\d.]+)$/.test(window.location.hostname);

/**
 * One of the versions Lucas is choosing from. On a preview it is the one asked for in the address
 * (`?name=option`) or last picked there; anywhere else, the first one.
 */
export function usePreviewChoice<T extends string>(name: string, options: readonly T[], first: T) {
  const [choice, setChoice] = useState<T>(first);
  const [canPick, setCanPick] = useState(false);

  // After mounting: the server's HTML has the first one and knows nothing of this visit.
  useEffect(() => {
    if (!isPreview()) return;
    setCanPick(true);
    const asked = new URLSearchParams(window.location.search).get(name) ?? localStorage.getItem(`preview-${name}`);
    const option = options.find((one) => one === asked);
    if (option) setChoice(option);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once: what is in the address is of the visit
  }, []);

  const pick = (next: T) => {
    localStorage.setItem(`preview-${name}`, next);
    setChoice(next);
  };
  return { choice, pick: canPick ? pick : null };
}

interface PreviewChoiceProps<T extends string> {
  label: string;
  /** The first letters of each text are all there is room for on a phone. */
  options: ReadonlyArray<{ id: T; text: string }>;
  choice: T;
  onPick: (choice: T) => void;
}

/** The versions side by side to choose from. Only on previews, until one is chosen. */
export function PreviewChoice<T extends string>({ label, options, choice, onPick }: PreviewChoiceProps<T>) {
  return (
    <div
      role="group"
      aria-label={`${label} (só na prévia)`}
      className="fixed left-1/2 top-[5px] z-[1000] flex -translate-x-1/2 gap-0.5 whitespace-nowrap rounded-full bg-[#111] p-0.5 text-[12px] font-semibold text-white shadow-[0_4px_20px_rgba(0,0,0,0.35)] min-[1200px]:left-[calc(50%+202px)] min-[1200px]:top-2 min-[1200px]:translate-x-0"
    >
      {options.map(({ id, text }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === choice}
          onClick={() => onPick(id)}
          className="h-11 min-w-11 rounded-full px-3 min-[1200px]:h-9 aria-pressed:bg-white aria-pressed:text-black"
        >
          {text.slice(0, 1)}
          <span className="max-[1199px]:sr-only">{text.slice(1)}</span>
        </button>
      ))}
    </div>
  );
}
