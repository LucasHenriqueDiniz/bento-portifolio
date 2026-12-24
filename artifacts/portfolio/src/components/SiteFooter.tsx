import { useTranslation } from "react-i18next";
import { Link } from "wouter";

/** The way to what is not in the menu. */
export function SiteFooter({ className = "" }: { className?: string }) {
  const { t } = useTranslation("common");
  return (
    <footer className={`text-center text-[13px] print:hidden ${className}`}>
      <Link href="/donate" className="inline-flex min-h-11 items-center px-3 underline decoration-current/40 underline-offset-4 hover:decoration-current">
        {t("footer.donate")}
      </Link>
    </footer>
  );
}
