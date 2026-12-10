"use client";

import { FileDown } from "lucide-react";
import { useTranslation } from "@/lib/i18n-context";
import { cvHref } from "@/lib/site";

// Sidebar control beside the theme and language toggles: downloads the CV PDF in the page's language
// (lib/site.js CV_FILES). A plain <a download> — a static file, so no client routing or prefetch.
const CvDownload = () => {
  const { t, i18n } = useTranslation();
  const href = cvHref(i18n.language);
  const label = t("Layout.downloadCv");

  return (
    <a
      href={href}
      download={href.split("/").pop()}
      aria-label={label}
      title={label}
      className="relative w-10 h-10 flex items-center justify-center border border-[color:var(--color-border-hover)] bg-transparent rounded-full transition-colors duration-300 group hover:shadow-md hover:bg-[color:var(--color-border-hover)]"
    >
      <FileDown
        aria-hidden="true"
        className="w-5 h-5 transition-transform duration-300 group-hover:scale-110 text-[color:var(--color-icon-nor)]"
      />
    </a>
  );
};

export default CvDownload;
