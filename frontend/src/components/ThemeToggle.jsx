import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "../contexts/ThemeContext";

export default function ThemeToggle() {
  const { mode, setMode } = useTheme();
  const { t } = useTranslation();

  const Icon = mode === "dark" ? Moon : mode === "light" ? Sun : Monitor;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-testid="theme-toggle-button"
        aria-label={t("common.theme")}
        className="inline-flex items-center justify-center rounded-md border border-border/60 h-8 w-8 hover:bg-muted transition-all duration-300"
      >
        <Icon className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[8rem]">
        <DropdownMenuItem
          data-testid="theme-option-light"
          onClick={() => setMode("light")}
          className={mode === "light" ? "font-bold text-primary" : ""}
        >
          <Sun className="h-4 w-4" /> {t("common.light")}
        </DropdownMenuItem>
        <DropdownMenuItem
          data-testid="theme-option-dark"
          onClick={() => setMode("dark")}
          className={mode === "dark" ? "font-bold text-primary" : ""}
        >
          <Moon className="h-4 w-4" /> {t("common.dark")}
        </DropdownMenuItem>
        <DropdownMenuItem
          data-testid="theme-option-system"
          onClick={() => setMode("system")}
          className={mode === "system" ? "font-bold text-primary" : ""}
        >
          <Monitor className="h-4 w-4" /> {t("common.system")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
