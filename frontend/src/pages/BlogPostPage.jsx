import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";

import SEO from "../components/SEO";
import { cldUrl } from "../lib/cloudinary";
import { api } from "../lib/api";

function buildEmbedSrc(url) {
  if (!url) return null;
  const yt = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/
  );
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return url;
}

/** Pick the translation for the active locale, fall back to source. */
function pick(post, field, lang) {
  if (!post) return "";
  const m = post[`${field}_translations`] || {};
  if (lang && m[lang] && m[lang].trim()) return m[lang];
  return post[field] || "";
}

export default function BlogPostPage() {
  const { t, i18n } = useTranslation();
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [dest, setDest] = useState(null);

  const lang = (i18n.language || "en").split("-")[0];

  useEffect(() => {
    setPost(null);
    api
      .get(`/posts/${slug}`)
      .then((r) => {
        setPost(r.data);
        return api.get("/destinations").then((d) => {
          const m = d.data.find((x) => x.id === r.data.destination_id);
          setDest(m || null);
        });
      })
      .catch(() => setPost({ notFound: true }));
  }, [slug]);

  if (!post) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }
  if (post.notFound) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted-foreground">
        {t("common.noResults")}
      </div>
    );
  }

  const title = pick(post, "title", lang);
  const excerpt = pick(post, "excerpt", lang);
  const content = pick(post, "content", lang);

  const embedSrc = buildEmbedSrc(post.video_embed);
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <article
      data-testid="blog-post-page"
      className="max-w-3xl mx-auto px-6 lg:px-10 pt-12 pb-24 lg:pt-16 lg:pb-32"
    >
      <SEO
        title={title}
        description={excerpt}
        image={cldUrl(post.cover_image, { w: 1200, h: 630 })}
        type="article"
      />

      <Link
        to={dest ? `/travel/${dest.slug}` : "/travel"}
        data-testid="post-back"
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground/60 hover:text-primary transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />{" "}
        {dest ? dest.name : t("travel.backToBlog")}
      </Link>

      <header className="mt-8 animate-fade-up">
        {dest && (
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-3">
            {dest.name}
          </p>
        )}
        <h1 className="text-4xl sm:text-5xl font-black tracking-tighter leading-tight">
          {title}
        </h1>
        {date && (
          <p className="mt-4 text-sm text-muted-foreground">
            {t("travel.publishedOn", { date })}
          </p>
        )}
        {post.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.map((tg) => (
              <span
                key={tg}
                className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border border-border/60 rounded-sm text-foreground/60"
              >
                {tg}
              </span>
            ))}
          </div>
        )}
      </header>

      {post.cover_image && (
        <div className="mt-10 aspect-[16/9] overflow-hidden rounded-md bg-muted">
          <img
            src={cldUrl(post.cover_image, { w: 1400 })}
            alt={title}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div data-testid="post-content" className="prose-blog mt-12">
        <ReactMarkdown>{content || ""}</ReactMarkdown>
      </div>

      {embedSrc && (
        <div className="mt-12 aspect-video overflow-hidden rounded-md bg-black">
          <iframe
            src={embedSrc}
            title={title}
            data-testid="post-video-embed"
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      )}
    </article>
  );
}
