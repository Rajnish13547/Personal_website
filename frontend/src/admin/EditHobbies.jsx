import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import ImageUploader from "../components/ImageUploader";
import { api } from "../lib/api";

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export default function EditHobbies() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/content/hobbies").then((r) => setData(r.data));
  }, []);

  if (!data) return <p className="text-muted-foreground">{t("common.loading")}</p>;

  const update = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const updateItem = (i, k, v) =>
    setData((d) => {
      const items = [...(d.items || [])];
      items[i] = { ...items[i], [k]: v };
      return { ...d, items };
    });
  const updateImage = (i, j, url) =>
    setData((d) => {
      const items = [...(d.items || [])];
      const imgs = [...(items[i].images || [])];
      imgs[j] = url;
      items[i] = { ...items[i], images: imgs };
      return { ...d, items };
    });
  const addImage = (i) =>
    setData((d) => {
      const items = [...(d.items || [])];
      items[i] = {
        ...items[i],
        images: [...(items[i].images || []), ""],
      };
      return { ...d, items };
    });
  const removeImage = (i, j) =>
    setData((d) => {
      const items = [...(d.items || [])];
      items[i] = {
        ...items[i],
        images: (items[i].images || []).filter((_, k) => k !== j),
      };
      return { ...d, items };
    });
  const addItem = () =>
    setData((d) => ({
      ...d,
      items: [
        ...(d.items || []),
        { id: crypto.randomUUID(), title: "", description: "", images: [] },
      ],
    }));
  const removeItem = (i) =>
    setData((d) => ({
      ...d,
      items: (d.items || []).filter((_, j) => j !== i),
    }));

  const save = async () => {
    setSaving(true);
    try {
      const r = await api.put("/content/hobbies", data);
      setData(r.data);
      toast.success(t("admin.saved"));
    } catch (e) {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-testid="admin-edit-hobbies" className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-3">
          {t("admin.editHobbies")}
        </p>
        <h1 className="text-3xl font-black tracking-tighter">Hobbies</h1>
      </div>

      <Field label="Intro">
        <textarea
          rows={3}
          data-testid="hobbies-intro"
          value={data.intro || ""}
          onChange={(e) => update("intro", e.target.value)}
          className={inputCls}
        />
      </Field>

      <div className="pt-4 border-t border-border/60">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Items</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addItem}
            data-testid="hobbies-add-item"
          >
            <Plus className="h-4 w-4" /> Add hobby
          </Button>
        </div>

        <div className="space-y-6">
          {(data.items || []).map((item, i) => (
            <div
              key={item.id || i}
              data-testid={`hobby-item-${i}`}
              className="rounded-md border border-border/60 p-4 space-y-3"
            >
              <input
                className={inputCls}
                placeholder="Title"
                data-testid={`hobby-title-${i}`}
                value={item.title || ""}
                onChange={(e) => updateItem(i, "title", e.target.value)}
              />
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Description"
                data-testid={`hobby-desc-${i}`}
                value={item.description || ""}
                onChange={(e) => updateItem(i, "description", e.target.value)}
              />
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-[0.2em] text-foreground/60">
                    Images
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addImage(i)}
                    data-testid={`hobby-add-image-${i}`}
                  >
                    <Plus className="h-4 w-4" /> Add image
                  </Button>
                </div>
                {(item.images || []).map((img, j) => (
                  <div
                    key={j}
                    data-testid={`hobby-image-row-${i}-${j}`}
                    className="flex items-start gap-2"
                  >
                    <div className="flex-1">
                      <ImageUploader
                        value={img}
                        onChange={(url) => updateImage(i, j, url)}
                        testId={`hobby-${i}-image-${j}`}
                        label="Upload image"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      data-testid={`hobby-remove-image-${i}-${j}`}
                      onClick={() => removeImage(i, j)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid={`hobby-remove-${i}`}
                  onClick={() => removeItem(i)}
                >
                  <Trash2 className="h-4 w-4" /> Remove hobby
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
          data-testid="hobbies-save-button"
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
