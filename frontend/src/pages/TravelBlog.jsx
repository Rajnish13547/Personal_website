import { ArrowRight, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import SEO from "../components/SEO";
import { cldUrl } from "../lib/cloudinary";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "../lib/api";

export default function TravelBlog() {
  const { t } = useTranslation();
  const [destinations, setDestinations] = useState([]);
  const [posts, setPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [destFilter, setDestFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/destinations").then((r) => r.data),
      api.get("/posts/tags").then((r) => r.data),
    ]).then(([d, tg]) => {
      setDestinations(d);
      setTags(tg);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { sort };
    if (destFilter !== "all") params.destination_id = destFilter;
    if (tagFilter !== "all") params.tag = tagFilter;
    if (search.trim()) params.search = search.trim();
    api.get("/posts", { params }).then((r) => {
      setPosts(r.data);
      setLoading(false);
    });
  }, [destFilter, tagFilter, sort, search]);

  const destMap = useMemo(
    () => Object.fromEntries(destinations.map((d) => [d.id, d])),
    [destinations]
  );

  return (
    <section
      data-testid="travel-page"
      className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-24 lg:pt-24 lg:pb-32"
    >
      <SEO title={t("travel.title")} description={t("travel.subtitle")} />
      {/* Header */}
      <div className="max-w-3xl animate-fade-up">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-6">
          {t("travel.subtitle")}
        </p>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none">
          {t("travel.title")}
        </h1>
      </div>

      {/* Destinations grid */}
      {destinations.length > 0 && (
        <div className="mt-16">
          <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-foreground/60 mb-6">
            {t("travel.destinations")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {destinations.map((d) => (
              <Link
                key={d.id}
                to={`/travel/${d.slug}`}
                data-testid={`destination-card-${d.slug}`}
                className="group block overflow-hidden rounded-md border border-border/60 bg-card hover:-translate-y-1 transition-all duration-300"
              >
                <div className="aspect-[4/5] overflow-hidden bg-muted">
                  {d.cover_image && (
                    <img
                      src={cldUrl(d.cover_image, { w: 800 })}
                      alt={d.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-2">
                    {d.region}
                  </p>
                  <h3 className="text-2xl font-bold tracking-tight">
                    {d.name}
                  </h3>
                  <p className="mt-2 text-sm text-foreground/70 line-clamp-2">
                    {d.summary}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground group-hover:text-primary transition-colors">
                    {t("travel.viewPosts")} <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="mt-20 border-t border-border/60 pt-10">
        <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-foreground/60 mb-6">
          All posts
        </h2>
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              data-testid="travel-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("travel.searchPlaceholder")}
              className="w-full pl-10 pr-3 py-2 text-sm rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <Select value={destFilter} onValueChange={setDestFilter}>
            <SelectTrigger
              data-testid="travel-destination-filter"
              className="w-full lg:w-44"
            >
              <SelectValue placeholder={t("travel.filterByDest")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("common.all")}</SelectItem>
              {destinations.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={tagFilter} onValueChange={setTagFilter}>
            <SelectTrigger
              data-testid="travel-tag-filter"
              className="w-full lg:w-40"
            >
              <SelectValue placeholder={t("travel.filterByTag")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("common.all")}</SelectItem>
              {tags.map((tg) => (
                <SelectItem key={tg.tag} value={tg.tag}>
                  {tg.tag} ({tg.count})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger
              data-testid="travel-sort"
              className="w-full lg:w-40"
            >
              <SelectValue placeholder={t("travel.sortBy")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">{t("common.newest")}</SelectItem>
              <SelectItem value="oldest">{t("common.oldest")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Posts list */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <p className="text-muted-foreground col-span-full">
              {t("common.loading")}
            </p>
          ) : posts.length === 0 ? (
            <p
              data-testid="travel-no-results"
              className="text-muted-foreground col-span-full"
            >
              {t("common.noResults")}
            </p>
          ) : (
            posts.map((p) => {
              const dest = destMap[p.destination_id];
              return (
                <Link
                  key={p.id}
                  to={`/travel/post/${p.slug}`}
                  data-testid={`post-card-${p.slug}`}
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
                    {dest && (
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-2">
                        {dest.name}
                      </p>
                    )}
                    <h3 className="text-xl font-bold tracking-tight">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-sm text-foreground/70 line-clamp-2">
                      {p.excerpt}
                    </p>
                    {p.tags?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.tags.slice(0, 3).map((tg) => (
                          <span
                            key={tg}
                            className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border border-border/60 rounded-sm text-foreground/60"
                          >
                            {tg}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
