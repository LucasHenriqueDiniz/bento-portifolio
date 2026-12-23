import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/Card";
import { Crab } from "@/components/crab/Crab";
import { Profiles, Role, Story } from "./Introduction";

/** The introduction: the crab inside a slowly turning ring, who this is, and where else to find him. */
export function AboutCard() {
  const { t } = useTranslation("home");
  const still = useReducedMotion() ?? false;

  return (
    <Card className="h-full rounded-2xl bg-panel border border-base" glowColor="var(--accent-glow)">
      <div className="flex h-full items-center gap-4 p-3.5">
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 15 }}
          className="relative h-[92px] w-[92px] shrink-0 self-start sm:self-center"
        >
          <span
            aria-hidden
            className={`absolute inset-0 rounded-full ${still ? "" : "animate-spin [animation-duration:7s]"}`}
            style={{ background: "conic-gradient(from 0deg, var(--accent), transparent 55%, var(--accent))" }}
          />
          <span className="absolute inset-[3px] flex items-center justify-center overflow-hidden rounded-full bg-field">
            <Crab alive className="w-[98px] shrink-0 translate-y-2" />
          </span>
        </motion.div>

        <div className="flex h-full min-w-0 flex-1 flex-col">
          {/* The home page's only h1: without it the page had no top-level heading. */}
          <h1 className="text-[19px] font-black leading-tight tracking-tight text-main">
            {t("about.greeting")} <span className="whitespace-nowrap text-brand">{t("about.name")}</span>
          </h1>
          <Role className="text-[12px] text-faint" />
          <Story
            className="mt-1.5 text-[12px] leading-[1.4] text-sub"
            linkClassName="font-semibold text-brand underline decoration-(--accent)/30 underline-offset-2 hover:decoration-(--accent)"
          />
          <Profiles
            className="mt-auto pt-2"
            linkClassName="border border-base bg-field text-sub outline-none hover:border-brand hover:text-brand focus-visible:ring-2 focus-visible:ring-(--accent)"
          />
        </div>
      </div>
    </Card>
  );
}
