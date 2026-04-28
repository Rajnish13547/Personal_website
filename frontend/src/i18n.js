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

// Sync <html lang="..."> for font/lang-aware CSS rules
const applyLang = (lng) => {
  const code = (lng || "en").split("-")[0];
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("lang", code);
  }
};
applyLang(i18n.language);
i18n.on("languageChanged", applyLang);

export default i18n;
