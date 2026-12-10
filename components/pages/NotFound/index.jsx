"use client";

import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n-context";
import { resolveLocale } from "@/lib/site";
import { twMerge } from "tailwind-merge";

export default function NotFound() {
  const { t } = useTranslation();
  // Ways out stay in the URL's locale: "/ar" and "/ar/portfolio" on an /ar/* 404.
  const { base } = resolveLocale(usePathname());

  return (
    <section
      className={twMerge(
        "w-full px-4 xxs:px-6 xs:px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24",
        "min-h-screen flex items-center justify-center relative"
      )}
    >
      <div className="absolute inset-0 opacity-5" aria-hidden="true">
        <div className="w-full h-full bg-[image:repeating-linear-gradient(45deg,_var(--color-primary)_0,_var(--color-primary)_1px,_transparent_1px,_transparent_30px)]" />
      </div>

      <div className="max-w-2xl mx-auto relative z-10 text-center animate-fade-in">
        <p className="font-bold text-gradient-accent text-[4rem] xxs:text-[5rem] sm:text-[6rem] md:text-[7rem] leading-none mb-2">
          404
        </p>
        <h1 className="text-[1.5rem] xxs:text-[1.75rem] xs:text-[2rem] sm:text-[2.5rem] md:text-[2.75rem] font-bold text-gradient-primary mb-3 xxs:mb-4">
          {t("NotFound.title")}
        </h1>
        <div className="w-16 xxs:w-20 xs:w-24 h-1 bg-gradient-primary mx-auto mb-4 xxs:mb-6" />
        <p className="text-[color:var(--color-main1)] leading-relaxed text-[0.95rem] xxs:text-[1rem] sm:text-[1.05rem] mb-6 xxs:mb-8">
          {t("NotFound.description")}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 xxs:gap-4 justify-center">
          <a
            href={base || "/"}
            className="bg-gradient-primary text-white px-6 xxs:px-7 xs:px-8 py-3 xxs:py-3.5 sm:py-4 rounded-xl font-semibold hover-lift hover-glow transition-all duration-300 shadow-custom-lg text-[0.9rem] xxs:text-[0.95rem] sm:text-[1rem]"
          >
            {t("NotFound.backHome")}
          </a>
          <a
            href={`${base}/portfolio`}
            className="glass border border-[color:var(--color-harsh-border)] text-[color:var(--color-main1)] px-6 xxs:px-7 xs:px-8 py-3 xxs:py-3.5 sm:py-4 rounded-xl font-semibold hover-lift transition-all duration-300 text-[0.9rem] xxs:text-[0.95rem] sm:text-[1rem]"
          >
            {t("NotFound.viewPortfolio")}
          </a>
        </div>
      </div>
    </section>
  );
}
