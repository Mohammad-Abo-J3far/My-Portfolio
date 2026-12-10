"use client";

import { useLayoutEffect, useRef } from "react";
import { useTranslation } from "@/lib/i18n-context";
import { Sun, Moon } from "lucide-react";
import useTheme from "@/hooks/useTheme";

const ThemeIconToggle = () => {
  const { t } = useTranslation();
  // Drives the accessible name only (dark on the server / first paint, then follows <html>).
  const { isLight } = useTheme();
  // Semantics: default = dark (no class). light = has .light-theme
  const isLightRef = useRef(false);

  useLayoutEffect(() => {
    const storedLight = localStorage.getItem("theme") === "light";
    isLightRef.current = storedLight;
    document.documentElement.classList.toggle("light-theme", storedLight);
  }, []);

  const toggleTheme = () => {
    isLightRef.current = !isLightRef.current;
    document.documentElement.classList.toggle("light-theme", isLightRef.current);
    localStorage.setItem("theme", isLightRef.current ? "light" : "dark");
  };

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="relative w-10 h-10 flex items-center justify-center border border-[color:var(--color-border-hover)] bg-transparent rounded-full overflow-hidden transition-colors duration-300 group hover:shadow-md hover:bg-[color:var(--color-border-hover)]"
      aria-label={isLight ? t("Layout.switchToDarkTheme") : t("Layout.switchToLightTheme")}
    >
      {/* Light mode shows Sun (when .light-theme is present) */}
      <Sun
        className="absolute w-5 h-5 transition-all duration-300 
        opacity-0 light-theme:opacity-100 group-hover:scale-110 group-hover:rotate-12 
        text-[color:var(--color-icon-nor)]"
      />
      {/* Dark mode (default) shows Moon */}
      <Moon
        className="absolute w-5 h-5 transition-all duration-300 
        opacity-100 light-theme:opacity-0 group-hover:scale-110 group-hover:rotate-12 
        text-[color:var(--color-icon-nor)]"
      />
    </button>
  );
};

export default ThemeIconToggle;
