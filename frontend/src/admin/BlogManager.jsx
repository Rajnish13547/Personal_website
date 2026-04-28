import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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

export default function BlogManager() {
  const { t } = useTranslation();
  const [destinations, setDestinations] = useState([]);
  const [posts, setPosts] = useState([]);
  const [filterDest, setFilterDest] = useState("all");
  const [editingDest, setEditingDest] = useState(null);
  const [destOpen, setDestOpen] = useState(false);

  const refresh = async () => {
    const [d, p] = await Promise.all([
      api.get("/destinations").then((r) => r.data),
      api.get("/posts").then((r) => r.data),
    ]);
    setDestinations(d);
    setPosts(p);
  };

  useEffect(() => {
    refresh();
  }, []);

  const visiblePosts =
    filterDest === "all"
      ? posts
      : posts.filter((p) => p.destination_id === filterDest);

  const startEditDest = (d) => {
    setEditingDest(
      d ? { ...d } : { slug: "", name: "", region: "", summary: "", cover_image: "" }
    );
    setDestOpen(true);
  };

  const saveDest = async () => {
    if (!editingDest) return;
    try {
      const payload = {
        slug: editingDest.slug || slugify(editingDest.name || ""),
        name: editingDest.name,
        region: editingDest.region || "",
        summary: editingDest.summary || "",
        cover_image: editingDest.cover_image || "",
      };
      if (editingDest.id) {
        await api.put(`/destinations/${editingDest.id}`, payload);
      } else {
        await api.post("/destinations", payload);
      }
      toast.success(t("admin.saved"));
      setDestOpen(false);
      setEditingDest(null);
      refresh();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Save failed");
    }
  };

  const delDest = async (d) => {
    if (
      !window.confirm(
        `Delete destination "${d.name}" and all its posts? This cannot be undone.`
      )
    )
      return;
    await api.delete(`/destinations/${d.id}`);
    toast.success(t("admin.deleted"));
    refresh();
  };

  const delPost = async (p) => {
    if (!window.confirm(`Delete post "${p.title}"?`)) return;
    await api.delete(`/posts/${p.id}`);
    toast.success(t("admin.deleted"));
    refresh();
  };

  return (
    <div data-testid="admin-blog-manager" className="space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-3">
          {t("admin.manageBlog")}
        </p>
        <h1 className="text-3xl font-black tracking-tighter">Travel Blog</h1>
      </div>

      {/* Destinations */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{t("admin.destinations")}</h2>
          <Button
            size="sm"
            onClick={() => startEditDest(null)}
            data-testid="blog-add-destination"
          >
            <Plus className="h-4 w-4" /> {t("admin.addNew")}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {destinations.map((d) => (
            <div
              key={d.id}
              data-testid={`destination-row-${d.slug}`}
              className="flex gap-3 p-3 rounded-md border border-border/60"
            >
              <div className="h-16 w-16 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                {d.cover_image && (
                  <img
                    src={d.cover_image}
                    alt={d.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{d.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {d.region} · /{d.slug}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => startEditDest(d)}
                  data-testid={`destination-edit-${d.slug}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => delDest(d)}
                  data-testid={`destination-delete-${d.slug}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Posts */}
      <section className="border-t border-border/60 pt-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold">{t("admin.posts")}</h2>
          <div className="flex items-center gap-2">
            <Select value={filterDest} onValueChange={setFilterDest}>
              <SelectTrigger
                className="w-44"
                data-testid="blog-filter-destination"
              >
                <SelectValue placeholder="Destination" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All destinations</SelectItem>
                {destinations.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button asChild size="sm">
              <Link to="/admin/blog/post/new" data-testid="blog-add-post">
                <Plus className="h-4 w-4" /> {t("admin.addNew")}
              </Link>
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          {visiblePosts.length === 0 ? (
            <p className="text-muted-foreground text-sm">No posts yet.</p>
          ) : (
            visiblePosts.map((p) => (
              <div
                key={p.id}
                data-testid={`post-row-${p.slug}`}
                className="flex gap-3 p-3 rounded-md border border-border/60 items-center"
              >
                <div className="h-12 w-12 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                  {p.cover_image && (
                    <img
                      src={p.cover_image}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{p.title}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    /{p.slug}
                    {p.tags?.length > 0 && ` · ${p.tags.join(", ")}`}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="outline"
                    asChild
                    data-testid={`post-edit-${p.slug}`}
                  >
                    <Link to={`/admin/blog/post/${p.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => delPost(p)}
                    data-testid={`post-delete-${p.slug}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Destination dialog */}
      <Dialog open={destOpen} onOpenChange={setDestOpen}>
        <DialogContent data-testid="destination-dialog">
          <DialogHeader>
            <DialogTitle>
              {editingDest?.id ? "Edit destination" : "New destination"}
            </DialogTitle>
            <DialogDescription>
              Group of related blog posts (e.g., a country).
            </DialogDescription>
          </DialogHeader>
          {editingDest && (
            <div className="space-y-4">
              <input
                className={inputCls}
                placeholder="Name"
                data-testid="destination-name"
                value={editingDest.name}
                onChange={(e) =>
                  setEditingDest({
                    ...editingDest,
                    name: e.target.value,
                    slug:
                      editingDest.id ? editingDest.slug : slugify(e.target.value),
                  })
                }
              />
              <input
                className={inputCls}
                placeholder="Slug (URL piece)"
                data-testid="destination-slug"
                value={editingDest.slug}
                onChange={(e) =>
                  setEditingDest({ ...editingDest, slug: slugify(e.target.value) })
                }
              />
              <input
                className={inputCls}
                placeholder="Region"
                data-testid="destination-region"
                value={editingDest.region}
                onChange={(e) =>
                  setEditingDest({ ...editingDest, region: e.target.value })
                }
              />
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Summary"
                data-testid="destination-summary"
                value={editingDest.summary}
                onChange={(e) =>
                  setEditingDest({ ...editingDest, summary: e.target.value })
                }
              />
              <ImageUploader
                value={editingDest.cover_image}
                onChange={(url) =>
                  setEditingDest({ ...editingDest, cover_image: url })
                }
                testId="destination-cover"
                label="Upload cover"
              />
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDestOpen(false)}
              data-testid="destination-cancel"
            >
              {t("common.cancel")}
            </Button>
            <Button onClick={saveDest} data-testid="destination-save">
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
