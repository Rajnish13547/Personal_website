import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import SEO from "../components/SEO";
import { cldUrl } from "../lib/cloudinary";
import { api } from "../lib/api";

export default function Hobbies() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/content/hobbies").then((r) => setData(r.data));
  }, []);

  if (!data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  // Flatten all images into a masonry, but group by hobby
  return (
    <section
      data-testid="hobbies-page"
      className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-24 lg:pt-24 lg:pb-32"
    >
      <SEO title={t("hobbies.title")} description={data.intro} />
      <div className="max-w-3xl animate-fade-up">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-6">
          {t("hobbies.subtitle")}
        </p>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none">
          {t("hobbies.title")}
        </h1>
        <p className="mt-8 text-lg font-light text-foreground/75 leading-relaxed">
          {data.intro}
        </p>
      </div>

      <div className="mt-16 space-y-20">
        {(data.items || []).map((hobby, hi) => (
          <div
            key={hobby.id || hi}
            data-testid={`hobby-section-${hi}`}
            className="animate-fade-up"
            style={{ animationDelay: `${hi * 80}ms` }}
          >
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {hobby.title}
              </h2>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                0{hi + 1}
              </span>
            </div>
            <p className="text-base lg:text-lg font-light text-foreground/75 max-w-3xl mb-8">
              {hobby.description}
            </p>
            {hobby.images?.length > 0 && (
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
                {hobby.images.map((img, i) => (
                  <div
                    key={i}
                    className="mb-6 break-inside-avoid overflow-hidden rounded-md border border-border/40 group"
                    data-testid={`hobby-image-${hi}-${i}`}
                  >
                    <img
                      src={cldUrl(img, { w: 800 })}
                      alt=""
                      loading="lazy"
                      className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
