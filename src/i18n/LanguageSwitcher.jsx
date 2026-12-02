"use client";
import useI18n from "./useI18n";

export default function LanguageSwitcher() {
  const { lang, setLang } = useI18n();

  return (
    <select value={lang} onChange={(e) => setLang(e.target.value)}>
      <option value="fr">FR</option>
      <option value="ar">AR</option>
      <option value="tn">TN</option>
      <option value="en">EN</option>
    </select>
  );
}

