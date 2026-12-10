"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Rendered width: the case-study body column (max-w-4xl = 896px) on wide screens, the viewport below lg.
const SIZES = "(min-width: 1024px) 896px, 100vw";
// A slide counts as current once this share of it is inside the track.
const VISIBLE_RATIO = 0.6;
// Most dots that fit beside the two arrows in the narrowest card (below Tailwind's `xs`, 440px); with more
// slides the dots give way to an "n / total" counter there.
const MAX_DOTS_NARROW = 5;
// Phone art direction: below Tailwind's `sm` (640px) a slide's `phoneSrc` crop replaces the full shot.
const PHONE_MEDIA = "(max-width: 639px)";
// Widths offered for the phone crop: next.config.js deviceSizes up to the crop's own width (the optimizer
// rejects other widths), at next/image's default quality, through the default loader's URL format.
const PHONE_WIDTHS = [640, 750, 828, 1080, 1200];
const IMAGE_QUALITY = 75;
const phoneSrcSet = (image) => PHONE_WIDTHS.filter((w) => w <= image.width)
  .map((w) => `/_next/image?url=${encodeURIComponent(image.src)}&w=${w}&q=${IMAGE_QUALITY} ${w}w`)
  .join(", ");

const CONTROL_CLASS =
  "glass border border-[color:var(--color-harsh-border)] text-[color:var(--color-main1)] rounded-full p-2 transition-opacity duration-300 disabled:opacity-40 disabled:cursor-default focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--color-primary-text)]";

// Screenshot slider of a case-study page: a scroll-snap track (native swipe, native right-to-left in
// Arabic), prev/next buttons and one dot per slide. No autoplay, no captions; a slide may carry a short
// visible `note` about the screenshot itself. `images` are { id, src (static import), alt, phoneSrc?, note? },
// `labels` is CaseStudies.gallery ({ label, prev, next, goTo }).
// With one image the controls are not rendered.
export default function CaseStudyGallery({ images, labels }) {
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const [active, setActive] = useState(0);
  const total = images.length;

  // The current slide follows the track, whichever way it was moved (swipe, wheel, buttons, keys).
  useEffect(() => {
    const track = trackRef.current;
    if (!track || total < 2) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        }
      },
      { root: track, threshold: VISIBLE_RATIO },
    );
    slideRefs.current.forEach((slide) => slide && observer.observe(slide));
    return () => observer.disconnect();
  }, [total]);

  // Scroll the track by the slide's offset from the track's edge: a relative distance, so the same code
  // is right in both reading directions (RTL scroll positions are negative in current browsers).
  const goTo = (index) => {
    const track = trackRef.current;
    const slide = slideRefs.current[index];
    if (!track || !slide) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: slide.getBoundingClientRect().left - track.getBoundingClientRect().left,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  // Arrow keys follow the reading direction: in Arabic, ArrowLeft is "next".
  const onKeyDown = (event) => {
    if (total < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = (event.key === "ArrowRight") !== rtl;
    const target = active + (forward ? 1 : -1);
    event.preventDefault();
    if (target >= 0 && target < total) goTo(target);
  };

  const dotLabel = (index) => labels.goTo.replace("{n}", index + 1).replace("{total}", total);
  const compactBelowXs = total > MAX_DOTS_NARROW;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.label}
      onKeyDown={onKeyDown}
      className="glass rounded-2xl p-2 xxs:p-3 animate-slide-up"
    >
      <ul
        ref={trackRef}
        tabIndex={total > 1 ? 0 : undefined}
        className="flex overflow-x-auto snap-x snap-mandatory rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--color-primary-text)]"
      >
        {images.map((image, index) => (
          <li
            key={image.id}
            ref={(el) => { slideRefs.current[index] = el; }}
            data-index={index}
            className="w-full shrink-0 snap-center"
          >
            {image.phoneSrc ? (
              <picture>
                <source media={PHONE_MEDIA} srcSet={phoneSrcSet(image.phoneSrc)} sizes="100vw" />
                <Image src={image.src} alt={image.alt} sizes={SIZES} priority={index === 0}
                  className="w-full h-auto rounded-xl" />
              </picture>
            ) : (
              <Image src={image.src} alt={image.alt} sizes={SIZES} priority={index === 0}
                className="w-full h-auto rounded-xl" />
            )}
            {/* Optional note about the screenshot itself (e.g. an added highlight), visible to everyone. */}
            {image.note ? (
              <p className="mt-2 px-2 text-center text-[color:var(--color-main2)] text-[0.75rem] xs:text-[0.8rem] leading-relaxed">
                {image.note}
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      {total > 1 ? (
        <div className="mt-2 xxs:mt-3 flex items-center justify-center gap-2 xxs:gap-3">
          <button type="button" aria-label={labels.prev} onClick={() => goTo(active - 1)}
            disabled={active === 0} className={CONTROL_CLASS}>
            <ChevronLeft aria-hidden="true" className="w-4 h-4 rtl:rotate-180" />
          </button>
          {/* Many slides on a narrow screen: the dots would overflow the card, so a "n / total" counter
              stands in for them below `xs` (the arrows and swipe still move between slides). */}
          {compactBelowXs ? (
            <span className="xs:hidden min-w-[3.5rem] text-center tabular-nums text-[0.85rem] text-[color:var(--color-main1)]">
              <span dir="ltr">{active + 1} / {total}</span>
            </span>
          ) : null}
          <div className={compactBelowXs ? "hidden xs:flex items-center gap-2 xxs:gap-3" : "flex items-center gap-2 xxs:gap-3"}>
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                aria-label={dotLabel(index)}
                aria-current={index === active ? "true" : undefined}
                onClick={() => goTo(index)}
                className="p-1.5 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--color-primary-text)]"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2.5 rounded-full transition-all duration-300 ${
                    index === active ? "w-6 bg-[color:var(--color-primary-text)]" : "w-2.5 bg-[color:var(--color-main2)] opacity-50"
                  }`}
                />
              </button>
            ))}
          </div>
          <button type="button" aria-label={labels.next} onClick={() => goTo(active + 1)}
            disabled={active === total - 1} className={CONTROL_CLASS}>
            <ChevronRight aria-hidden="true" className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
