import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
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

const SOCIAL_OPTIONS = ["github", "linkedin", "twitter", "email", "globe"];

export default function EditIntro() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/content/intro").then((r) => setData(r.data));
  }, []);

  if (!data) return <p className="text-muted-foreground">{t("common.loading")}</p>;

  const update = (key, val) => setData((d) => ({ ...d, [key]: val }));
  const updateSocial = (i, key, val) =>
    setData((d) => {
      const copy = [...(d.social_links || [])];
      copy[i] = { ...copy[i], [key]: val };
      return { ...d, social_links: copy };
    });
  const addSocial = () =>
    setData((d) => ({
      ...d,
      social_links: [
        ...(d.social_links || []),
        { label: "", url: "", icon: "globe" },
      ],
    }));
  const removeSocial = (i) =>
    setData((d) => ({
      ...d,
      social_links: (d.social_links || []).filter((_, j) => j !== i),
    }));

  const save = async () => {
    setSaving(true);
    try {
      const r = await api.put("/content/intro", data);
      setData(r.data);
      toast.success(t("admin.saved"));
    } catch (err) {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-testid="admin-edit-intro" className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-3">
          {t("admin.editIntro")}
        </p>
        <h1 className="text-3xl font-black tracking-tighter">Introduction</h1>
      </div>

      <Field label="Name">
        <input
          type="text"
          data-testid="intro-field-name"
          value={data.name || ""}
          onChange={(e) => update("name", e.target.value)}
          className={inputCls}
        />
      </Field>
      <Field label="Title / role">
        <input
          type="text"
          data-testid="intro-field-title"
          value={data.title || ""}
          onChange={(e) => update("title", e.target.value)}
          className={inputCls}
        />
      </Field>
      <Field label="Tagline">
        <input
          type="text"
          data-testid="intro-field-tagline"
          value={data.tagline || ""}
          onChange={(e) => update("tagline", e.target.value)}
          className={inputCls}
        />
      </Field>
      <Field label="Bio">
        <textarea
          rows={6}
          data-testid="intro-field-bio"
          value={data.bio || ""}
          onChange={(e) => update("bio", e.target.value)}
          className={inputCls}
        />
      </Field>

      <Field label="Profile image">
        <ImageUploader
          value={data.profile_image}
          onChange={(url) => update("profile_image", url)}
          testId="intro-profile-uploader"
        />
      </Field>

      <Field label="Resume URL (optional)">
        <input
          type="text"
          data-testid="intro-field-resume"
          value={data.resume_url || ""}
          onChange={(e) => update("resume_url", e.target.value)}
          placeholder="https://…"
          className={inputCls}
        />
      </Field>

      <Field label="Social links">
        <div className="space-y-3">
          {(data.social_links || []).map((s, i) => (
            <div
              key={i}
              data-testid={`intro-social-row-${i}`}
              className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center"
            >
              <Select
                value={s.icon || "globe"}
                onValueChange={(v) => updateSocial(i, "icon", v)}
              >
                <SelectTrigger
                  data-testid={`intro-social-icon-${i}`}
                  className="sm:w-32"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SOCIAL_OPTIONS.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input
                type="text"
                placeholder="Label"
                value={s.label || ""}
                onChange={(e) => updateSocial(i, "label", e.target.value)}
                data-testid={`intro-social-label-${i}`}
                className={`${inputCls} sm:flex-1`}
              />
              <input
                type="text"
                placeholder="URL"
                value={s.url || ""}
                onChange={(e) => updateSocial(i, "url", e.target.value)}
                data-testid={`intro-social-url-${i}`}
                className={`${inputCls} sm:flex-1`}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                data-testid={`intro-social-remove-${i}`}
                onClick={() => removeSocial(i)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addSocial}
            data-testid="intro-social-add"
          >
            <Plus className="h-4 w-4" /> Add link
          </Button>
        </div>
      </Field>

      <div className="pt-4 border-t border-border/60">
        <Button
          onClick={save}
          disabled={saving}
          data-testid="intro-save-button"
        >
          {saving ? "Saving…" : t("common.save")}
        </Button>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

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
