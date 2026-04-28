import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LANGS = [
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "nl", label: "Nederlands" },
];

export default function LanguageToggle() {
  const { i18n, t } = useTranslation();
  const current = (i18n.language || "en").split("-")[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-testid="language-toggle-button"
        aria-label={t("common.language")}
        className="inline-flex items-center gap-1.5 rounded-md border border-border/60 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-muted transition-all duration-300"
      >
        <Languages className="h-3.5 w-3.5" />
        <span>{current}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[10rem]">
        {LANGS.map((l) => (
          <DropdownMenuItem
            key={l.code}
            data-testid={`language-option-${l.code}`}
            onClick={() => i18n.changeLanguage(l.code)}
            className={current === l.code ? "font-bold text-primary" : ""}
          >
            {l.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
