import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { api } from "../lib/api";

/**
 * ImageUploader – signed Cloudinary upload via FastAPI backend.
 * Props:
 *  - value: string (current image URL)
 *  - onChange: (url) => void
 *  - folder: optional folder under uploads/
 *  - testId: prefix for data-testid
 */
export default function ImageUploader({
  value,
  onChange,
  folder = "uploads/personal-website",
  testId = "image-uploader",
  label = "Upload image",
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const sig = await api
        .get("/cloudinary/signature", { params: { folder, resource_type: "image" } })
        .then((r) => r.data);

      const form = new FormData();
      form.append("file", file);
      form.append("api_key", sig.api_key);
      form.append("timestamp", sig.timestamp);
      form.append("signature", sig.signature);
      form.append("folder", sig.folder);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${sig.cloud_name}/image/upload`,
        { method: "POST", body: form }
      );
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText);
      }
      const data = await res.json();
      onChange(data.secure_url);
      toast.success("Image uploaded");
    } catch (err) {
      console.error(err);
      toast.error("Upload failed: " + (err?.message || "unknown error"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-3">
        {value ? (
          <div className="relative h-24 w-24 rounded-md overflow-hidden border border-border/60">
            <img
              src={value}
              alt=""
              className="h-full w-full object-cover"
              data-testid={`${testId}-preview`}
            />
            <button
              type="button"
              onClick={() => onChange("")}
              data-testid={`${testId}-clear`}
              className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
              aria-label="Remove image"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="h-24 w-24 rounded-md border border-dashed border-border/60 flex items-center justify-center text-muted-foreground">
            <ImagePlus className="h-6 w-6" />
          </div>
        )}
        <div className="flex-1 space-y-2">
          <Button
            type="button"
            variant="outline"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            data-testid={`${testId}-button`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" /> {label}
              </>
            )}
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
            data-testid={`${testId}-input`}
          />
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="…or paste image URL"
            data-testid={`${testId}-url-input`}
            className="w-full text-sm rounded-md border border-input bg-background px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
    </div>
  );
}
