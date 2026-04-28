import { Loader2, Save, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { api } from "../lib/api";

const LANGS = [
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "nl", label: "Nederlands" },
];

const inputCls =
  "w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export default function EditTranslations() {
  const { t } = useTranslation();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [savingKey, setSavingKey] = useState(null);

  useEffect(() => {
    api.get("/translations/keys").then((r) => setRows(r.data));
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter(
      (r) =>
        r.key.toLowerCase().includes(q) ||
        LANGS.some((l) => (r[l.code] || "").toLowerCase().includes(q))
    );
  }, [rows, search]);

  const groups = useMemo(() => {
    const g = {};
    filtered.forEach((r) => {
      const top = r.key.split(".")[0];
      g[top] = g[top] || [];
      g[top].push(r);
    });
    return g;
  }, [filtered]);

  const updateField = (key, lang, value) => {
    setRows((rs) =>
      rs.map((r) => (r.key === key ? { ...r, [lang]: value, _dirty: true } : r))
    );
  };

  const saveRow = async (row) => {
    setSavingKey(row.key);
    try {
      const values = {};
      LANGS.forEach((l) => {
        values[l.code] = row[l.code] || "";
      });
      await api.put(`/translations/${encodeURIComponent(row.key)}`, { values });
      setRows((rs) =>
        rs.map((r) => (r.key === row.key ? { ...r, _dirty: false } : r))
      );
      toast.success(t("admin.saved"));
    } catch (e) {
      toast.error("Save failed");
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div data-testid="admin-edit-translations" className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-3">
          {t("admin.editTranslations")}
        </p>
        <h1 className="text-3xl font-black tracking-tighter">UI Translations</h1>
        <p className="mt-3 text-sm text-foreground/70">
          Live edit the labels visitors see across the site. Changes persist to MongoDB and are loaded on every page boot.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by key or text…"
          data-testid="translations-search"
          className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {Object.entries(groups).map(([groupName, groupRows]) => (
        <section key={groupName}>
          <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-foreground/60 mb-3">
            {groupName}
          </h2>
          <div className="space-y-2">
            {groupRows.map((row) => (
              <div
                key={row.key}
                data-testid={`translation-row-${row.key}`}
                className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr_1fr_auto] gap-2 items-start p-3 rounded-md border border-border/60"
              >
                <div className="font-mono text-xs text-foreground/70 break-all">
                  {row.key}
                </div>
                {LANGS.map((l) => (
                  <textarea
                    key={l.code}
                    rows={1}
                    placeholder={l.label}
                    value={row[l.code] || ""}
                    onChange={(e) => updateField(row.key, l.code, e.target.value)}
                    data-testid={`translation-${row.key}-${l.code}`}
                    className={`${inputCls} font-${l.code === "ja" ? "noto" : "sans"}`}
                    style={l.code === "ja" ? { fontFamily: "Noto Sans JP, Inter, sans-serif" } : {}}
                  />
                ))}
                <Button
                  size="sm"
                  variant={row._dirty ? "default" : "outline"}
                  onClick={() => saveRow(row)}
                  disabled={savingKey === row.key}
                  data-testid={`translation-save-${row.key}`}
                >
                  {savingKey === row.key ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
