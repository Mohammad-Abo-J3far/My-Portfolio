"use client";

import { forwardRef } from "react";
import { useTranslation } from "@/lib/i18n-context";
import { Menu, X } from "lucide-react";

// Closed: the menu button, 1rem from the corner (p-3: 50px). Open: the close (X) button sits in the strip
// the drawer leaves free, so it is a little smaller and closer to the corner (p-2: 42px, 0.5rem in) and never
// covers the drawer. The drawer width keeps clear of this footprint through --sidebar-toggle-clear
// (styles/globals.css): keep the two in sync.
const CLOSED_POSITION = { ltr: "right-4", rtl: "left-4" };
const OPEN_POSITION = { ltr: "right-2", rtl: "left-2" };

const SidebarToggle = forwardRef(function SidebarToggle({ onToggle, isOpen, isRTL = false }, ref) {
  const { t } = useTranslation();
  const dir = isRTL ? "rtl" : "ltr";
  const positionClass = isOpen ? `${OPEN_POSITION[dir]} p-2` : `${CLOSED_POSITION[dir]} p-3`;
  return (
    <button
      ref={ref}
      className={`lg:hidden fixed top-4 z-[1000] ${positionClass} glass rounded-xl border border-[color:var(--color-border)] text-[color:var(--color-text)] shadow-custom-lg hover-lift hover-glow transition-all duration-300 backdrop-blur-xl`}
      onClick={onToggle}
      type="button"
      aria-label={t("Layout.toggleSidebar")}
      aria-expanded={isOpen}
      aria-controls="sidebar-drawer"
    >
      {isOpen ? 
        <X className="w-6 h-6 text-[color:var(--color-primary)]" /> : 
        <Menu className="w-6 h-6 text-[color:var(--color-primary)]" />
      }
    </button>
  );
});

export default SidebarToggle;
