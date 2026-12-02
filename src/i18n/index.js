import fr from "./locales/fr";
import ar from "./locales/ar";
import tn from "./locales/tn";
import en from "./locales/en";

export const dictionaries = { fr, ar, tn, en };

export const RTL_LANGS = ["ar", "tn"];

export function translate(lang, path) {
  const keys = path.split(".");
  let value = dictionaries[lang];

  for (const key of keys) {
    value = value?.[key];
  }

  return value || path;
}
