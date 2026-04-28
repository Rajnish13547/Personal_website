import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "./locales/en/translation.json";
import ja from "./locales/ja/translation.json";
import nl from "./locales/nl/translation.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ja: { translation: ja },
      nl: { translation: nl },
    },
    fallbackLng: "en",
    supportedLngs: ["en", "ja", "nl"],
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "site-language",
    },
  });

const applyLang = (lng) => {
  const code = (lng || "en").split("-")[0];
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("lang", code);
  }
};
applyLang(i18n.language);
i18n.on("languageChanged", applyLang);

/**
 * Pull live translations from the backend and merge them on top of the
 * bundled JSON. Bundled JSON acts as a permanent fallback.
 */
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
fetch(`${BACKEND_URL}/api/translations`)
  .then((r) => (r.ok ? r.json() : null))
  .then((data) => {
    if (!data) return;
    // data shape: { en: { "nav.intro": "Introduction", ... }, ja: {...}, nl: {...} }
    Object.entries(data).forEach(([lng, dottedMap]) => {
      const nested = {};
      Object.entries(dottedMap || {}).forEach(([dotted, value]) => {
        if (!value) return;
        const parts = dotted.split(".");
        let cur = nested;
        for (let i = 0; i < parts.length - 1; i++) {
          cur[parts[i]] = cur[parts[i]] || {};
          cur = cur[parts[i]];
        }
        cur[parts[parts.length - 1]] = value;
      });
      i18n.addResourceBundle(lng, "translation", nested, true, true);
    });
  })
  .catch(() => {
    /* network blip — keep using bundled fallbacks */
  });

export default i18n;
