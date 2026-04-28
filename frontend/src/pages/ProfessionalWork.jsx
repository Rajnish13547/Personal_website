import { ExternalLink, FileText, Github } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import SEO from "../components/SEO";
import { api } from "../lib/api";

export default function ProfessionalWork() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/content/professional").then((r) => setData(r.data));
  }, []);

  if (!data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <section
      data-testid="professional-page"
      className="max-w-6xl mx-auto px-6 lg:px-10 pt-16 pb-24 lg:pt-24 lg:pb-32"
    >
      <SEO
        title={t("professional.title")}
        description={data.summary || t("professional.subtitle")}
      />
      <div className="max-w-3xl animate-fade-up">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-6">
          {t("professional.subtitle")}
        </p>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none">
          {t("professional.title")}
        </h1>
        <p className="mt-8 text-lg font-light text-foreground/75 leading-relaxed">
          {data.summary}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {data.github_url && (
            <a
              href={data.github_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="professional-github"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold border border-border/60 hover:bg-muted transition-all"
            >
              <Github className="h-4 w-4" /> {t("professional.viewGithub")}
            </a>
          )}
          {data.resume_url && (
            <a
              href={data.resume_url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="professional-resume"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold border border-border/60 hover:bg-muted transition-all"
            >
              <FileText className="h-4 w-4" /> {t("professional.downloadResume")}
            </a>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-20 border-l border-border/60 pl-8 sm:pl-12 space-y-16">
        {(data.experiences || []).map((exp, i) => (
          <article
            key={exp.id || i}
            data-testid={`experience-card-${i}`}
            className="relative animate-fade-up"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="absolute -left-[41px] sm:-left-[57px] top-1.5 h-3 w-3 rounded-full bg-primary ring-4 ring-background" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              {exp.period}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
              {exp.role}{" "}
              <span className="text-foreground/50 font-normal">@ {exp.company}</span>
            </h2>
            {exp.location && (
              <p className="text-sm text-muted-foreground mt-1">{exp.location}</p>
            )}
            <p className="mt-4 text-base lg:text-lg font-light text-foreground/75 leading-relaxed">
              {exp.description}
            </p>
            {exp.projects?.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-foreground/60 mb-2">
                  {t("professional.projects")}
                </p>
                <ul className="space-y-1.5">
                  {exp.projects.map((p, j) => (
                    <li
                      key={j}
                      className="flex items-start gap-2 text-sm text-foreground/80"
                    >
                      <ExternalLink className="h-3.5 w-3.5 mt-1 text-primary flex-shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
