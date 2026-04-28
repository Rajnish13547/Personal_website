/**
 * Cloudinary URL helper.
 *
 * Transparently injects responsive sizing + auto quality + auto format into
 * Cloudinary `secure_url`s. Non-Cloudinary URLs are returned unchanged so
 * the helper is safe to call on any image src.
 */
export function cldUrl(url, opts = {}) {
  if (!url || typeof url !== "string") return url;
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  const { w, h, q = "auto", f = "auto", c = "fill", g = "auto" } = opts;
  const t = [`q_${q}`, `f_${f}`];
  if (w || h) {
    t.unshift(`c_${c}`);
    if (g) t.unshift(`g_${g}`);
  }
  if (w) t.push(`w_${w}`);
  if (h) t.push(`h_${h}`);
  return url.replace("/upload/", `/upload/${t.join(",")}/`);
}

export const cldThumb = (url, w = 600) => cldUrl(url, { w });
export const cldHero = (url, w = 1600) => cldUrl(url, { w });
