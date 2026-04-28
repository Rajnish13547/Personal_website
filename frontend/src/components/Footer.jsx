import { Github } from "lucide-react";
import { useTranslation } from "react-i18next";

const GITHUB_URL = process.env.REACT_APP_GITHUB_URL || "https://github.com";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer
      data-testid="site-footer"
      className="border-t border-border/60 py-10 px-6 lg:px-10 mt-24"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>{t("footer.built")}</span>
          <a
            data-testid="footer-github-link"
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-foreground hover:text-primary transition-colors"
          >
            <Github className="h-4 w-4" /> {t("footer.github")}
          </a>
        </div>
        <p className="text-xs uppercase tracking-[0.2em]">
          © {new Date().getFullYear()} — {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}
