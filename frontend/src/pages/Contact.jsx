import { Mail } from "lucide-react";
import { useTranslation } from "react-i18next";

import SEO from "../components/SEO";

const CONTACT_EMAIL =
  process.env.REACT_APP_CONTACT_EMAIL || "you@example.com";

export default function Contact() {
  const { t } = useTranslation();
  const mailto = `mailto:${CONTACT_EMAIL}?subject=Hello%20from%20your%20website`;
  return (
    <section
      data-testid="contact-page"
      className="max-w-3xl mx-auto px-6 lg:px-10 pt-24 pb-32 lg:pt-32 text-center"
    >
      <SEO title={t("contact.title")} description={t("contact.subtitle")} />
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-6">
        {t("contact.subtitle")}
      </p>
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none">
        {t("contact.title")}
      </h1>
      <div className="mt-16 flex flex-col items-center">
        <a
          href={mailto}
          data-testid="contact-email-icon"
          aria-label={t("contact.emailMe")}
          className="group inline-flex items-center justify-center h-28 w-28 rounded-full border border-primary/40 bg-primary/5 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300"
        >
          <Mail className="h-12 w-12 transition-transform duration-300 group-hover:scale-110" />
        </a>
        <a
          href={mailto}
          data-testid="contact-email-link"
          className="mt-6 text-base font-medium underline underline-offset-4 hover:text-primary transition-colors"
        >
          {CONTACT_EMAIL}
        </a>
      </div>
    </section>
  );
}
