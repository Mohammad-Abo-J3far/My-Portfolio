"use client";

import { useLayoutEffect, useState } from "react";

// Tracks <html dir>. `initialIsRTL` is the server-known direction so the first
// render is already correct; the observer then follows client-side changes
// (soft navigation, LocaleNotFound setting lang/dir). Layout effect so a
// correction lands before paint.
export default function useDirection(initialIsRTL = false) {
  const [isRTL, setIsRTL] = useState(initialIsRTL);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const update = () => setIsRTL(root.dir === "rtl");
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["dir"] });
    return () => observer.disconnect();
  }, []);

  return { isRTL };
}

export { useDirection };
