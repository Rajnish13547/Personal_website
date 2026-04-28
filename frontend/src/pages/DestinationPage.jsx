import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";

import SEO from "../components/SEO";
import { cldUrl } from "../lib/cloudinary";
import { api } from "../lib/api";

export default function DestinationPage() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const [dest, setDest] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api
      .get(`/destinations/${slug}`)
      .then((r) => setDest(r.data))
      .catch(() => setDest({ notFound: true }));
    api
      .get("/posts", { params: { destination_slug: slug, sort: "newest" } })
      .then((r) => setPosts(r.data));
  }, [slug]);

  if (!dest) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }
  if (dest.notFound) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted-foreground">
        {t("common.noResults")}
      </div>
    );
  }

  return (
    <section
      data-testid="destination-page"
      className="max-w-7xl mx-auto px-6 lg:px-10 pt-12 pb-24 lg:pt-16 lg:pb-32"
    >
      <SEO
        title={dest.name}
        description={dest.summary}
        image={cldUrl(dest.cover_image, { w: 1200, h: 630 })}
      />
      <Link
        to="/travel"
        data-testid="destination-back"
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground/60 hover:text-primary transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {t("travel.backToBlog")}
      </Link>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 animate-fade-up">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-4">
            {dest.region}
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none">
            {dest.name}
          </h1>
          <p className="mt-6 text-lg font-light text-foreground/75 leading-relaxed">
            {dest.summary}
          </p>
        </div>
        <div className="lg:col-span-5">
          {dest.cover_image && (
            <div className="aspect-[4/5] overflow-hidden rounded-md bg-muted">
              <img
                src={cldUrl(dest.cover_image, { w: 900 })}
                alt={dest.name}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-16 border-t border-border/60 pt-10">
        <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-foreground/60 mb-6">
          {t("travel.postsIn", { name: dest.name })}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.length === 0 ? (
            <p className="text-muted-foreground col-span-full">
              {t("common.noResults")}
            </p>
          ) : (
            posts.map((p) => (
              <Link
                key={p.id}
                to={`/travel/post/${p.slug}`}
                data-testid={`destination-post-${p.slug}`}
                className="group block overflow-hidden rounded-md border border-border/60 bg-card hover:-translate-y-1 transition-all duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  {p.cover_image && (
                    <img
                      src={cldUrl(p.cover_image, { w: 600 })}
                      alt={p.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-bold tracking-tight">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm text-foreground/70 line-clamp-2">
                    {p.excerpt}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground group-hover:text-primary transition-colors">
                    {t("travel.readPost")} <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
