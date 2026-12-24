/** Only in the preview: what Lucas still has to confirm before the page goes live. It leaves with the preview. */
export function ToCheck({ children }: { children: string }) {
  return <mark className="to-check">{children}</mark>;
}
