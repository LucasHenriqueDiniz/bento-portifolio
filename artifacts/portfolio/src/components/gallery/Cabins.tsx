import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Lock } from "lucide-react";
import { SENSITIVE, type Piece } from "@/constants/gallery";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { OnOpen } from "./Rope";

const SKIPS_KEY = "gallery_skip_nsfw_warning";

/** The sensitive drawings, each behind the door of a beach cabin. Nothing of them loads before the warning. */
export function Cabins({ onOpen }: { onOpen: OnOpen }) {
  const { t } = useTranslation("gallery");
  const [asked, setAsked] = useState<{ piece: Piece; from: HTMLElement } | null>(null);
  const [skips, setSkips] = useState(() => typeof window !== "undefined" && sessionStorage.getItem(SKIPS_KEY) === "1");

  return (
    <>
      <ul className="cabins">
        {SENSITIVE.map((piece) => (
          <li key={piece.id}>
            <button type="button" className="cabin" aria-haspopup="dialog" onClick={({ currentTarget }) => (skips ? onOpen(piece, currentTarget) : setAsked({ piece, from: currentTarget }))}>
              <span className="cabin-roof" />
              <span className="cabin-door">
                <span className="cabin-plank">
                  <Lock size={15} aria-hidden />
                  <b>{piece.title}</b> {piece.year}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AlertDialog open={asked !== null} onOpenChange={(open) => !open && setAsked(null)}>
        <AlertDialogContent className="border-base bg-panel text-main">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("nsfwWarning.title")}</AlertDialogTitle>
            <AlertDialogDescription className="text-sub">{t("nsfwWarning.description")}</AlertDialogDescription>
          </AlertDialogHeader>
          <label className="flex min-h-11 items-center gap-2 text-[13px] text-sub">
            <input
              type="checkbox"
              checked={skips}
              onChange={(event) => {
                setSkips(event.target.checked);
                sessionStorage.setItem(SKIPS_KEY, event.target.checked ? "1" : "0");
              }}
              className="accent-[var(--accent)]"
            />
            {t("nsfwWarning.remember")}
          </label>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("nsfwWarning.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={() => asked && onOpen(asked.piece, asked.from)}>{t("nsfwWarning.confirm")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
