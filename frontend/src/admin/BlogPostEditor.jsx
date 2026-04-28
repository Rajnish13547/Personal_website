import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ImageUploader from "../components/ImageUploader";
import { api } from "../lib/api";

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function BlogPostEditor() {
  const { t } = useTranslation();
  const { postId } = useParams();
  const nav = useNavigate();
  const isNew = !postId;

  const [destinations, setDestinations] = useState([]);
  const [post, setPost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [postUuid, setPostUuid] = useState(null);

  useEffect(() => {
    api.get("/destinations").then((r) => setDestinations(r.data));
    if (isNew) {
      setPost({
        destination_id: "",
        slug: "",
        title: "",
        excerpt: "",
        cover_image: "",
        tags: [],
        content: "",
        video_embed: "",
      });
    } else {
      // postId from URL is the internal uuid; we need to fetch. We'll list all and pick.
      api.get("/posts").then((r) => {
        const found = r.data.find((p) => p.id === postId);
        if (found) {
          setPost(found);
          setPostUuid(found.id);
        } else {
          toast.error("Post not found");
          nav("/admin/blog");
        }
      });
    }
  }, [postId, isNew, nav]);

  if (!post) return <p className="text-muted-foreground">{t("common.loading")}</p>;

  const update = (k, v) => setPost((p) => ({ ...p, [k]: v }));

  const save = async () => {
    if (!post.destination_id) {
      toast.error("Pick a destination");
      return;
    }
    if (!post.title) {
      toast.error("Title required");
      return;
    }
    const payload = {
      destination_id: post.destination_id,
      slug: post.slug || slugify(post.title),
      title: post.title,
      excerpt: post.excerpt || "",
      cover_image: post.cover_image || "",
      tags: post.tags || [],
      content: post.content || "",
      video_embed: post.video_embed || "",
    };
    setSaving(true);
    try {
      if (isNew) {
        const r = await api.post("/posts", payload);
        toast.success("Post created");
        nav(`/admin/blog/post/${r.data.id}`);
      } else {
        await api.put(`/posts/${postUuid}`, payload);
        toast.success(t("admin.saved"));
      }
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-testid="admin-blog-post-editor" className="space-y-6">
      <button
        onClick={() => nav("/admin/blog")}
        data-testid="post-editor-back"
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground/60 hover:text-primary transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {t("admin.manageBlog")}
      </button>

      <h1 className="text-3xl font-black tracking-tighter">
        {isNew ? "New post" : "Edit post"}
      </h1>

      <Field label="Destination">
        <Select
          value={post.destination_id || ""}
          onValueChange={(v) => update("destination_id", v)}
        >
          <SelectTrigger
            data-testid="post-destination-select"
            className="w-full"
          >
            <SelectValue placeholder="Select destination" />
          </SelectTrigger>
          <SelectContent>
            {destinations.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field label="Title">
        <input
          className={inputCls}
          data-testid="post-title"
          value={post.title}
          onChange={(e) => {
            const v = e.target.value;
            update("title", v);
            if (isNew) update("slug", slugify(v));
          }}
        />
      </Field>

      <Field label="Slug">
        <input
          className={inputCls}
          data-testid="post-slug"
          value={post.slug}
          onChange={(e) => update("slug", slugify(e.target.value))}
        />
      </Field>

      <Field label="Excerpt">
        <textarea
          rows={2}
          className={inputCls}
          data-testid="post-excerpt"
          value={post.excerpt}
          onChange={(e) => update("excerpt", e.target.value)}
        />
      </Field>

      <Field label="Cover image">
        <ImageUploader
          value={post.cover_image}
          onChange={(url) => update("cover_image", url)}
          testId="post-cover"
          label="Upload cover"
        />
      </Field>

      <Field label="Tags (comma separated)">
        <input
          className={inputCls}
          data-testid="post-tags"
          value={(post.tags || []).join(", ")}
          onChange={(e) =>
            update(
              "tags",
              e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
        />
      </Field>

      <Field label="Content (Markdown supported)">
        <textarea
          rows={14}
          className={`${inputCls} font-mono text-xs`}
          data-testid="post-content"
          value={post.content}
          onChange={(e) => update("content", e.target.value)}
        />
      </Field>

      <Field label="Video embed URL (YouTube / Vimeo) — optional">
        <input
          className={inputCls}
          data-testid="post-video"
          value={post.video_embed || ""}
          onChange={(e) => update("video_embed", e.target.value)}
          placeholder="https://www.youtube.com/watch?v=…"
        />
      </Field>

      <div className="pt-4 border-t border-border/60">
        <Button
          onClick={save}
          disabled={saving}
          data-testid="post-save-button"
        >
          {saving ? "Saving…" : t("common.save")}
        </Button>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-[0.2em] text-foreground/60 block mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}
