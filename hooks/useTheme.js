"use client";

import { useLayoutEffect, useState } from "react";

const LIGHT_CLASS = "light-theme";

// Tracks the light theme class on <html>. Layout effect so the first client
// paint already reflects a class set by the pre-hydration theme script.
export default function useTheme() {
  const [isLight, setIsLight] = useState(false);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const update = () => setIsLight(root.classList.contains(LIGHT_CLASS));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return { isLight };
}

export { useTheme };
