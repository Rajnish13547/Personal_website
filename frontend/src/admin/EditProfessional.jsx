import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { api } from "../lib/api";

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export default function EditProfessional() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/content/professional").then((r) => setData(r.data));
  }, []);

  if (!data) return <p className="text-muted-foreground">{t("common.loading")}</p>;

  const update = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const updateExp = (i, k, v) =>
    setData((d) => {
      const copy = [...(d.experiences || [])];
      copy[i] = { ...copy[i], [k]: v };
      return { ...d, experiences: copy };
    });
  const updateProjects = (i, raw) => {
    const arr = raw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    updateExp(i, "projects", arr);
  };
  const addExp = () =>
    setData((d) => ({
      ...d,
      experiences: [
        ...(d.experiences || []),
        {
          id: crypto.randomUUID(),
          company: "",
          role: "",
          period: "",
          location: "",
          description: "",
          projects: [],
        },
      ],
    }));
  const removeExp = (i) =>
    setData((d) => ({
      ...d,
      experiences: (d.experiences || []).filter((_, j) => j !== i),
    }));

  const save = async () => {
    setSaving(true);
    try {
      const r = await api.put("/content/professional", data);
      setData(r.data);
      toast.success(t("admin.saved"));
    } catch (e) {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-testid="admin-edit-professional" className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-3">
          {t("admin.editProfessional")}
        </p>
        <h1 className="text-3xl font-black tracking-tighter">Professional</h1>
      </div>

      <Field label="Summary">
        <textarea
          rows={4}
          data-testid="professional-summary"
          value={data.summary || ""}
          onChange={(e) => update("summary", e.target.value)}
          className={inputCls}
        />
      </Field>

      <Field label="GitHub URL">
        <input
          type="text"
          data-testid="professional-github-url"
          value={data.github_url || ""}
          onChange={(e) => update("github_url", e.target.value)}
          className={inputCls}
        />
      </Field>

      <Field label="Resume URL">
        <input
          type="text"
          data-testid="professional-resume-url"
          value={data.resume_url || ""}
          onChange={(e) => update("resume_url", e.target.value)}
          className={inputCls}
        />
      </Field>

      <div className="pt-4 border-t border-border/60">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Experiences</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addExp}
            data-testid="professional-add-experience"
          >
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>

        <div className="space-y-6">
          {(data.experiences || []).map((exp, i) => (
            <div
              key={exp.id || i}
              data-testid={`professional-experience-${i}`}
              className="rounded-md border border-border/60 p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  className={inputCls}
                  placeholder="Role"
                  data-testid={`exp-role-${i}`}
                  value={exp.role || ""}
                  onChange={(e) => updateExp(i, "role", e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="Company"
                  data-testid={`exp-company-${i}`}
                  value={exp.company || ""}
                  onChange={(e) => updateExp(i, "company", e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="Period (e.g., 2023 — Present)"
                  data-testid={`exp-period-${i}`}
                  value={exp.period || ""}
                  onChange={(e) => updateExp(i, "period", e.target.value)}
                />
                <input
                  className={inputCls}
                  placeholder="Location"
                  data-testid={`exp-location-${i}`}
                  value={exp.location || ""}
                  onChange={(e) => updateExp(i, "location", e.target.value)}
                />
              </div>
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Description"
                data-testid={`exp-desc-${i}`}
                value={exp.description || ""}
                onChange={(e) => updateExp(i, "description", e.target.value)}
              />
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Projects (one per line)"
                data-testid={`exp-projects-${i}`}
                value={(exp.projects || []).join("\n")}
                onChange={(e) => updateProjects(i, e.target.value)}
              />
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid={`exp-remove-${i}`}
                  onClick={() => removeExp(i)}
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-border/60">
        <Button
          onClick={save}
          disabled={saving}
          data-testid="professional-save-button"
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
