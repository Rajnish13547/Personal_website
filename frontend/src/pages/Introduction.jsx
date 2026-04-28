import { ArrowRight, Github, Linkedin, Twitter, Globe, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import SEO from "../components/SEO";
import { cldUrl } from "../lib/cloudinary";
import { api } from "../lib/api";

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  email: Mail,
  globe: Globe,
};

export default function Introduction() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/content/intro").then((r) => setData(r.data));
  }, []);

  if (!data) {
    return (
      <div data-testid="intro-loading" className="min-h-[60vh] flex items-center justify-center text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <section
      data-testid="intro-page"
      className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-24 lg:pt-24 lg:pb-32"
    >
      <SEO
        title={data.name ? `${data.name} — ${data.title}` : "Introduction"}
        description={data.tagline || data.bio?.slice(0, 160)}
        image={cldUrl(data.profile_image, { w: 1200, h: 630 })}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left column: typography-led intro */}
        <div className="lg:col-span-7 animate-fade-up">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-6">
            {t("intro.headline")}
          </p>
          <h1
            data-testid="intro-heading"
            className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tighter leading-[0.95]"
          >
            I'm <span className="text-primary">{data.name || "Rajnish"}</span>.
            <br />
            <span className="text-foreground/60">{data.title}</span>
          </h1>
          <p className="mt-8 text-lg lg:text-xl font-light text-foreground/75 max-w-2xl leading-relaxed">
            {data.tagline}
          </p>
          <p className="mt-6 text-base lg:text-lg font-light text-foreground/70 max-w-2xl leading-relaxed">
            {data.bio}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              to="/professional"
              data-testid="intro-cta-work"
              className="inline-flex items-center gap-2 bg-foreground text-background px-5 py-3 rounded-md text-sm font-semibold hover:bg-primary hover:text-primary-foreground transition-all duration-300"
            >
              {t("intro.viewWork")}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {data.resume_url ? (
              <a
                href={data.resume_url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="intro-resume-link"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold border border-border/70 hover:bg-muted transition-all duration-300"
              >
                {t("intro.downloadResume")}
              </a>
            ) : null}
          </div>

          {data.social_links?.length > 0 && (
            <div className="mt-12 flex flex-wrap items-center gap-2">
              {data.social_links.map((s, i) => {
                const Icon = ICON_MAP[s.icon] || Globe;
                return (
                  <a
                    key={i}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`intro-social-${s.icon || i}`}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold px-3 py-2 rounded-md border border-border/60 hover:border-primary hover:text-primary transition-all duration-300"
                  >
                    <Icon className="h-3.5 w-3.5" /> {s.label}
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: offset profile image */}
        <div className="lg:col-span-5 lg:pt-12">
          <div className="relative animate-fade-up [animation-delay:200ms]">
            <div className="absolute -top-3 -left-3 w-full h-full border border-primary/30 rounded-md hidden lg:block" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted">
              {data.profile_image && (
                <img
                  src={cldUrl(data.profile_image, { w: 800 })}
                  alt={data.name || "Profile"}
                  data-testid="intro-profile-image"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
