import { Languages, Moon, Sun } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { useTheme } from "../contexts/ThemeContext";

export default function PublicPreferences() {
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const isDark = theme !== "light";

  return (
    <div className="ms-public-preferences" aria-label="Display preferences">
      <button type="button" onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Light mode" : "Dark mode"}>
        {isDark ? <Sun size={16}/> : <Moon size={16}/>}
        <span>{isDark ? "Dark" : "Light"}</span>
      </button>
      <button type="button" onClick={() => setLanguage(language === "id" ? "en" : "id")}
        aria-label="Change language" title="Change language">
        <Languages size={16}/><span>{language === "id" ? "ID" : "EN"}</span>
      </button>
    </div>
  );
}
