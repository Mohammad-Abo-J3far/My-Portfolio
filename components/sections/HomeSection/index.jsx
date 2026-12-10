"use client";
import Image from "next/image";
import bgImg1 from "@/public/img/bg-img1.avif";
import bgImg2 from "@/public/img/bg-img5.avif";
import { twMerge } from "tailwind-merge";
import { useTranslation } from "@/lib/i18n-context";
import useTheme from "@/hooks/useTheme";
import useDirection from "@/hooks/useDirection";
import { ReactTyped } from "react-typed";
import { useEffect, useState } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// null = not yet known (server render and first client render): the page shows the static role, so
// nothing types before the OS setting is read. The effect then resolves it to true/false.
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(null);
  useEffect(() => {
    const mql = window.matchMedia(REDUCED_MOTION_QUERY);
    const update = () => setReduced(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);
  return reduced;
}

export default function Home() {
  const { t } = useTranslation();
  const { isLight } = useTheme();
  const { isRTL } = useDirection();
  const reducedMotion = usePrefersReducedMotion();
  // The three parts of the professional title (ID-2), typed in turn.
  const roles = [0, 1, 2].map((i) => t(`Hero.title.list.${i}`));
  const paragraphClassName = twMerge(
    isLight
      ? `text-[color:var(--heading-color)] font-[600]`
      : `text-[color:var(--color-main1)] font-[500]`,
    `leading-relaxed animate-fade-in`,
    `text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] xsm:text-[1rem] sm:text-[1.05rem] md:text-[1.1rem] lg:text-[1.15rem] xl:text-[1.2rem] xxl:text-[1.25rem]`,
    isRTL ? `text-right` : `text-left`
  );
  const typedClassName = twMerge(
    `leading-[calc(1em+8px)] xxs:leading-[calc(1em+10px)] sm:leading-[calc(1em+12px)] lg:leading-[calc(1em+14px)]`,
    isRTL ? "inline-block w-full text-right " : ""
  );

  return (
    <section
      id="home"
      aria-label="Home Section"
      className={twMerge(
        `relative w-full min-h-screen px-4 xxs:px-6 xs:px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 flex items-center justify-center overflow-hidden`,
      )}
    >
      <Image
        src={bgImg1}
        alt=""
        fill
        priority
        className={twMerge(
          "object-cover transition-opacity duration-1000 ease-in-out",
          isLight ? "opacity-0" : "opacity-100",
          "absolute top-0 left-0 z-0",
        )}
      />

      <Image
        src={bgImg2}
        alt=""
        fill
        className={twMerge(
          "object-cover transition-opacity duration-1000 ease-in-out",
          isLight ? "opacity-100" : "opacity-0",
          "absolute top-0 left-0 z-0",
        )}
      />

      {/* Contrast overlay for readability in both themes */}
      <div
        className={twMerge(
          "absolute inset-0 z-[1] pointer-events-none transition-colors duration-300",
          isLight ? "bg-black/25" : "bg-black/50"
        )}
        aria-hidden="true"
      />

      <div className={twMerge(
        `flex items-center justify-center w-full h-full z-10`,
        `py-8 xxs:py-10 xs:py-12 sm:py-16 md:py-20 lg:py-24 xl:py-28`
      )}>
        <header
          className={twMerge(
            `flex flex-col items-start justify-center w-full max-w-6xl mx-auto text-left`,
            `rounded-2xl xxs:rounded-3xl border`,
            `p-5 xxs:p-6 xs:p-8 sm:p-10 md:p-12 lg:p-14 xl:p-16`,
            `bg-[color:var(--hero-surface)]`,
            isLight ? `backdrop-blur-md` : `backdrop-blur-sm`,
            `border-[color:var(--color-border)] shadow-custom-xl`
          )}
        >
          <h1
              dir={isRTL ? "rtl" : "ltr"}
            className={twMerge(
              `text-[color:var(--heading-color)] font-[900] leading-tight tracking-tight`,
              `text-[1.5rem] xxs:text-[1.75rem] xs:text-[2rem] xsm:text-[2.25rem] sm:text-[2.5rem] md:text-[2.75rem] lg:text-[3rem] xl:text-[3.5rem] xxl:text-[4rem]`,
            isRTL ? `w-full text-right` : ``
            )}
          >
            {t("Hero.name.text")}
          </h1>
          <p className="sr-only">
            {t("Hero.title.text")}
          </p>
          <div className={twMerge(
            `flex flex-col sm:flex-row items-start font-[800] leading-tight`,
            `mt-3 xxs:mt-4 xs:mt-5 sm:mt-6 md:mt-7`,
            `mb-4 xxs:mb-5 xs:mb-6 sm:mb-7 md:mb-8`,
            `gap-2 xxs:gap-3 sm:gap-3`,
            `text-[0.9rem] xxs:text-[1rem] xs:text-[1.1rem] xsm:text-[1.2rem] sm:text-[1.3rem] md:text-[1.4rem] lg:text-[1.5rem] xl:text-[1.75rem] xxl:text-[2rem]`,
            `h-[100px] xxs:h-[110px] xs:h-[115px] sm:h-[80px] md:h-[85px] lg:h-[90px] xl:h-[100px]`
          )}>
            <span
              aria-live="polite"
              dir={isRTL ? "rtl" : "ltr"}
              className={twMerge(
                `underline leading-tight unicode-isolate`,
                isLight
                  ? `text-[color:var(--color-accent-text)] decoration-[color:var(--color-primary2)]`
                  : `text-[color:var(--color-primary2)] decoration-[color:var(--color-accent)]`,
                `decoration-2 xxs:decoration-2 sm:decoration-3 lg:decoration-4`,
                `underline-offset-[5px] xxs:underline-offset-[6px] sm:underline-offset-[8px] md:underline-offset-[9px] lg:underline-offset-[10px]`,
                `min-h-[1.8rem] xxs:min-h-[2rem] xs:min-h-[2.2rem] sm:min-h-[2.4rem] md:min-h-[2.6rem] lg:min-h-[2.8rem] xl:min-h-[3.2rem]`,
                isRTL ? `w-full text-right underline-arabic` : ``
              )}
            >
              {reducedMotion !== false ? (
                <span style={{ direction: isRTL ? "rtl" : "ltr" }} className={typedClassName}>
                  {roles[0]}
                </span>
              ) : (
                <ReactTyped
                  strings={roles}
                  typeSpeed={30}
                  backSpeed={20}
                  backDelay={3000}
                  startDelay={800}
                  loop
                  style={{ direction: isRTL ? "rtl" : "ltr" }}
                  className={typedClassName}
                />
              )}
            </span>
          </div>
          
          <div className={twMerge(
            `max-w-5xl w-full`,
            `mt-2 xxs:mt-3 xs:mt-4 sm:mt-6 md:mt-7 lg:mt-8`
          )}>
            <p className={paragraphClassName}>
              {t("Hero.headline.text")}
            </p>
            <p className={twMerge(paragraphClassName, "mt-3")}>
              {t("Hero.discipline.text")}
            </p>
          </div>
          
          <div className={twMerge(
            `flex flex-col sm:flex-row`,
            `mt-3 xxs:mt-4 xs:mt-5 sm:mt-8 md:mt-9 lg:mt-10`,
            `gap-3 xxs:gap-3 sm:gap-4 md:gap-5`
          )}>
            <a
              href="#contact"
              className={twMerge(
                `bg-gradient-primary text-white rounded-xl font-[800] text-center`,
                `px-4 xxs:px-5 xs:px-6 sm:px-6 md:px-7 lg:px-8`,
                `py-2.5 xxs:py-3 sm:py-3 md:py-3.5 lg:py-4`,
                `text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem] md:text-[1.05rem] lg:text-[1.1rem]`,
                `hover-lift hover-glow transition-all duration-300 shadow-custom-xl`
              )}
            >
              {t("Hero.connect")}
            </a>
            <a
              href="#about"
              className={twMerge(
                `bg-transparent rounded-xl font-[800] text-center`,
                `px-4 xxs:px-5 xs:px-6 sm:px-6 md:px-7 lg:px-8`,
                `py-2.5 xxs:py-3 sm:py-3 md:py-3.5 lg:py-4`,
                `text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem] md:text-[1.05rem] lg:text-[1.1rem]`,
                `border border-[color:var(--color-primary)] text-[color:var(--color-primary-text)] hover:bg-[color:var(--color-primary-fill)] hover:text-white`,
                `transition-all duration-300 hover-lift shadow-custom-lg`
              )}
            >
              {t("Hero.about")}
            </a>
          </div>
        </header>
      </div>
    </section>
  );
}
