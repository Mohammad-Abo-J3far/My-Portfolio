"use client";

import ThemeIconToggle from "@/components/Shared/theme-icon-toggle";
import LanguageToggle from "@/components/Shared/language-icon-toggle";
import SidebarToggle from "@/components/Shared/sidebar-icon-toggle";
import CvDownload from "@/components/Shared/cv-download";
import { twMerge } from "tailwind-merge";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import myF1 from "@/public/img/MYF1.avif";
import myF2 from "@/public/img/MYF2.avif";
import Image from "next/image";
import { useTranslation } from "@/lib/i18n-context";
import { usePathname } from "next/navigation";
import { resolveLocale, homeSectionHref, SECTION_IDS } from "@/lib/site";
import useTheme from "@/hooks/useTheme";
import useDirection from "@/hooks/useDirection";

import {
  Home,
  User2,
  Mail,
  Briefcase,
  BadgeCheck,
  Users,
  Compass,
  Sparkles,
  FolderKanban,
  Layers,
  Award,
  Facebook,
  Linkedin,
} from "lucide-react";

const NAV_ICONS = {
  home: Home,
  about: User2,
  experience: Briefcase,
  platform: Layers,
  projects: FolderKanban,
  leadership: Users,
  approach: Compass,
  ai: Sparkles,
  skills: BadgeCheck,
  strengths: Award,
  contact: Mail,
};
const navItems = SECTION_IDS.map((id) => ({ id, icon: NAV_ICONS[id] }));

// Sidebar fit (spec §5.3, owner requirement): the whole sidebar fits, with no scrolling, whenever the
// sidebar itself is at least 400px high, at viewport widths of 360px and up. Out of scope: sidebar heights
// below 400px (a 390px-high phone landscape still fits through the two-column tier, but nothing is
// guaranteed there) and widths below 360px (two-column drawers narrower than ~348px may clip a label).
// Everything below follows the sidebar's OWN rendered height, not the viewport: the aside is a size
// container ([container-type:size]); --sidebar-fit-u (styles/globals.css) is written in cqh and the
// height tiers are @container queries. On phones the drawer is only as tall as the visible area while
// the browser toolbar shows, which 100vh / max-height media queries would not see.
// Every height-dependent size is clamp(F, F + var(--sidebar-fit-u) * G, C): F is the floor used at and
// below a 640px-high sidebar, C is the size the sidebar had before at that width breakpoint, and G is
// the growth in px per unit; --sidebar-fit-u runs from 0 at 640px to 1 at 1120px. G = (desktop cap - F)
// reaches the cap at 1120px, with two deliberate exceptions that keep tall screens closer to the
// original look: the photo ring grows faster (G 156, full 10.5rem from 960px) and the nav gap slower
// (G 10, 13.2px at 1080px instead of 16px). With 11 nav links the summed growth rate (desktop caps) is
// ~0.98px per px of height up to 960px and ~0.79 above it (link text taller than the icon from 960px
// while the ring has stopped), so the free space never shrinks as the sidebar gets taller.
// 2026-11-19 (11th item, "platform"): ramp start 600 -> 640, span 450 -> 480 and both tiers +40px, because
// at the floors one column of 11 links plus the photo needs ~611px (inactive links are 34px with the glass
// border) and the old 1.04px/px growth overlapped the toolbar from ~770px up.
const NAV_LINK_PY = `py-[clamp(0.375rem,0.375rem_+_var(--sidebar-fit-u)*6,0.5rem)] xxs:py-[clamp(0.375rem,0.375rem_+_var(--sidebar-fit-u)*6,0.75rem)]`;
const NAV_LINK_TEXT = `text-[length:clamp(0.8rem,0.8rem_+_var(--sidebar-fit-u)*4.8,0.85rem)] xxs:text-[length:clamp(0.8rem,0.8rem_+_var(--sidebar-fit-u)*4.8,0.9rem)] xs:text-[length:clamp(0.8rem,0.8rem_+_var(--sidebar-fit-u)*4.8,0.95rem)] sm:text-[length:clamp(0.8rem,0.8rem_+_var(--sidebar-fit-u)*4.8,1rem)] md:text-[length:clamp(0.8rem,0.8rem_+_var(--sidebar-fit-u)*4.8,1.05rem)] lg:text-[length:clamp(0.8rem,0.8rem_+_var(--sidebar-fit-u)*4.8,1.1rem)]`;
const NAV_GAP = `gap-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*10,0.5rem)] xxs:gap-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*10,0.75rem)] sm:gap-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*10,1rem)]`;
const HEADER_SPACING = `mt-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*16,0.5rem)] xs:mt-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*16,0.75rem)] sm:mt-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*16,1rem)] md:mt-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*16,1.25rem)] mb-[clamp(0.375rem,0.375rem_+_var(--sidebar-fit-u)*18,0.75rem)] xs:mb-[clamp(0.375rem,0.375rem_+_var(--sidebar-fit-u)*18,1rem)] sm:mb-[clamp(0.375rem,0.375rem_+_var(--sidebar-fit-u)*18,1.25rem)] md:mb-[clamp(0.375rem,0.375rem_+_var(--sidebar-fit-u)*18,1.5rem)] gap-[clamp(0.5rem,0.5rem_+_var(--sidebar-fit-u)*24,1rem)] xxs:gap-[clamp(0.5rem,0.5rem_+_var(--sidebar-fit-u)*24,1.25rem)] xs:gap-[clamp(0.5rem,0.5rem_+_var(--sidebar-fit-u)*24,1.5rem)] sm:gap-[clamp(0.5rem,0.5rem_+_var(--sidebar-fit-u)*24,1.75rem)] md:gap-[clamp(0.5rem,0.5rem_+_var(--sidebar-fit-u)*24,2rem)]`;
const NAME_BLOCK_GAP = `gap-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*12,0.5rem)] xxs:gap-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*12,0.75rem)] xs:gap-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*12,1rem)]`;
const PHOTO_RING_SIZE = `[--ring:clamp(4rem,4rem_+_var(--sidebar-fit-u)*156,10.5rem)]`;
const TOOLBAR_MB = `mb-[clamp(0.25rem,0.25rem_+_var(--sidebar-fit-u)*12,1rem)]`;
// Height tiers, on the sidebar's own height (keep 639/559 in sync with styles/globals.css):
// - below 640px the photo block is hidden (the only element that is ever hidden);
// - below 560px one column of 11 links no longer fits, so the nav becomes two columns with compact
//   links (smaller icon, padding and gaps; the same 32px height and 0.8rem text). Below 440px wide the
//   drawer is min(100% - --sidebar-toggle-clear, max(80vw, 20rem)) (DRAWER_NARROW_W): as wide as the
//   strip left free by the open close (X) toggle allows (100% = the viewport without its scrollbar), so
//   the toggle never covers the drawer -- 296px at 360 with a 10px scrollbar, 306px without one -- which
//   still fits the compact columns whenever the tier applies; from lg up --sidebar-w (a viewport media
//   query -- a desktop sidebar is exactly as tall as the viewport) widens the sidebar and the content
//   offset to at least 20rem. Grid order = DOM order, so the focus cycle is unchanged and RTL starts the
//   rows on the right.
// Browsers without container queries (Chrome < 105, Safari < 16, Firefox < 110): styles/globals.css has an
// @supports fallback that rebuilds --sidebar-fit-u from 100vh and mirrors both tiers as max-height media
// rules on the data-sidebar-* hooks below. Keep the tier rules here and there in sync.
const HIDE_ON_SHORT = `[@container(max-height:639px)]:hidden`;
const COLUMN_TWO_COLUMNS = `[@container(max-height:559px)]:px-1`;
const DRAWER_NARROW_W = `w-[min(100%_-_var(--sidebar-toggle-clear),max(80vw,20rem))] xxs:w-[min(100%_-_var(--sidebar-toggle-clear),max(80vw,20rem))]`;
const NAV_TWO_COLUMNS = `[@container(max-height:559px)]:grid [@container(max-height:559px)]:grid-cols-2 [@container(max-height:559px)]:content-center [@container(max-height:559px)]:gap-x-1 [@container(max-height:559px)]:px-0`;
const LINK_TWO_COLUMNS = `[@container(max-height:559px)]:px-2 [@container(max-height:559px)]:py-2 [@container(max-height:559px)]:gap-1`;
const ICON_TWO_COLUMNS = `[@container(max-height:559px)]:w-4 [@container(max-height:559px)]:h-4`;
const ACTIVE_LTR_TWO_COLUMNS = `[@container(max-height:559px)]:pl-3 [@container(max-height:559px)]:before:left-1`;
const ACTIVE_RTL_TWO_COLUMNS = `[@container(max-height:559px)]:pr-3 [@container(max-height:559px)]:before:right-1`;
const NavItem = ({ href, icon: Icon, activeTab, tabName, t, onNavigate, isRTL }) => (
  <div className="flex flex-row items-start justify-center group w-full">
    <a
      href={href}
      aria-label={t(`Sidebar.${tabName}`)}
      aria-current={activeTab === tabName ? 'page' : undefined}
      className={twMerge(
        // Sidebar fit (spec §5.3): vertical padding and font size scale with the viewport height,
        // capped at the original per-breakpoint sizes and floored at 0.8rem text / 32px hit target
        // (20px icon + 2 x 0.375rem padding).
        `relative flex items-center gap-2 xxs:gap-3 xs:gap-3 ${NAV_LINK_PY} px-3 xxs:px-4 xs:px-4 ${NAV_LINK_TEXT} ${LINK_TWO_COLUMNS} leading-tight w-full rounded-xl transition-all duration-300`,
        `hover-lift focus:outline-none focus:ring-2 focus:ring-[color:var(--color-primary)] focus:ring-offset-2 focus:ring-offset-[color:var(--color-bg-sidebar)]`,
        activeTab === tabName
          ? `font-semibold text-white bg-gradient-primary shadow-glow`
          : `glass font-normal text-[color:var(--color-main1)] hover:text-[color:var(--color-main)]`,
        `group-hover:shadow-custom-md`,
        // Active side indicator
        activeTab === tabName
          ? isRTL
            ? `pr-6 before:content-[''] before:absolute before:right-2 before:top-1/2 before:-translate-y-1/2 before:w-1 before:h-5 before:bg-[color:var(--color-accent)] before:rounded-full ${ACTIVE_RTL_TWO_COLUMNS}`
            : `pl-6 before:content-[''] before:absolute before:left-2 before:top-1/2 before:-translate-y-1/2 before:w-1 before:h-5 before:bg-[color:var(--color-accent)] before:rounded-full ${ACTIVE_LTR_TWO_COLUMNS}`
          : ""
      )}
      onClick={() => {
        if (typeof onNavigate === 'function') onNavigate();
      }}
    >
      <Icon
        className={twMerge(
          `w-5 h-5 ${ICON_TWO_COLUMNS} transition-all duration-300`,
          activeTab === tabName
            ? `text-white`
            : `text-[color:var(--color-main2)] group-hover:text-[color:var(--color-primary)]`,
        )}
        aria-hidden="true"
      />
      <span className={twMerge(`whitespace-nowrap`, activeTab === tabName && 'text-white')}>
        {t(`Sidebar.${tabName}`)}
      </span>
    </a>
  </div>
);

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
// The drawer only exists below Tailwind's `lg` breakpoint; at and above it the sidebar is static.
const DESKTOP_QUERY = "(min-width: 1024px)";

const Sidebar = ({ setIsOpen, isOpen, isRTL: isRTLProp = false }) => {
  // Initialised from the server-known direction so the sidebar renders on the
  // correct side on first paint; useDirection follows later direction changes.
  const { isRTL } = useDirection(isRTLProp);
  const { isLight } = useTheme();
  const [activeTab, setActiveTab] = useState("home");
  const { t } = useTranslation();
  const { pathname, base } = resolveLocale(usePathname());
  // Bare "#id" anchors only resolve on this locale's home route -- anywhere
  // else (including /portfolio, /contact, and a 404) they must be prefixed
  // with the current path's locale-aware home, mirroring Footer's anchor().
  const onHome = pathname === "/" || pathname === base;
  const onPortfolio = pathname.startsWith(`${base}/portfolio`);
  // A case-study page (/portfolio/<slug>) belongs to the home Platform section, not to Projects.
  const onCaseStudy = pathname.startsWith(`${base}/portfolio/`);

  const toggleRef = useRef(null);
  const asideRef = useRef(null);
  const wasOpen = useRef(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  // Mobile drawer focus management: focus the first link on open, trap Tab inside the
  // aside, close on Escape, and return focus to the toggle when it closes.
  useEffect(() => {
    const aside = asideRef.current;
    const mobile = !window.matchMedia(DESKTOP_QUERY).matches;
    if (!isOpen || !mobile || !aside) {
      if (wasOpen.current) {
        wasOpen.current = false;
        const active = document.activeElement;
        if (!active || active === document.body || aside?.contains(active)) toggleRef.current?.focus();
      }
      return undefined;
    }
    wasOpen.current = true;
    // The closed drawer is `visibility: hidden`, which only flips to visible once its
    // transition has started, so a link is not focusable on the first frames. Retry per frame.
    const firstLink = aside.querySelector("nav a");
    let focusFrame = 0;
    const focusFirstLink = (triesLeft) => {
      firstLink?.focus();
      if (triesLeft > 0 && !aside.contains(document.activeElement)) {
        focusFrame = requestAnimationFrame(() => focusFirstLink(triesLeft - 1));
      }
    };
    focusFrame = requestAnimationFrame(() => focusFirstLink(30));

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      // The close (X) toggle sits outside the aside; it closes the cycle so keyboard
      // users can reach the visible close control: drawer items..., toggle, first item.
      const toggle = toggleRef.current;
      const items = [...aside.querySelectorAll(FOCUSABLE), toggle].filter(Boolean);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!aside.contains(active) && active !== toggle) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (toggle && items.length > 1) {
        // The toggle is not next to the aside in DOM order, so step across it by hand.
        const lastInAside = items[items.length - 2];
        if (!e.shiftKey && active === lastInAside) {
          e.preventDefault();
          toggle.focus();
        } else if (e.shiftKey && active === toggle) {
          e.preventDefault();
          lastInAside.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    // The drawer does not exist from `lg` up: closing it there also removes the trap.
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onViewportChange = () => {
      if (mq.matches) setIsOpen(false);
    };
    mq.addEventListener("change", onViewportChange);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onViewportChange);
    };
  }, [isOpen, setIsOpen]);

  useLayoutEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            if (id) setActiveTab(id);
          }
        });
      },
      {
        // Thin centre-line strip (1% of the viewport height): the section crossing
        // the viewport's vertical centre is active. A ratio threshold can't work --
        // sections taller than the viewport never reach it inside a narrow band.
        // Non-zero height on purpose: insets summing to 100% give a zero-height
        // root whose rounding is engine-dependent.
        rootMargin: "-49% 0px -50% 0px",
        threshold: 0,
      },
    );

    SECTION_IDS.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    // Bottom-of-page detection to ensure 'contact' activates when scrolled to the end
    const handleScroll = () => {
      const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 4;
      if (nearBottom) setActiveTab("contact");
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Reflect hash changes (e.g., when navigating from /portfolio to /#about)
    const handleHashChange = () => {
      const hash = window.location.hash?.replace('#', '') || '';
      if (SECTION_IDS.includes(hash)) setActiveTab(hash);
    };
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Highlight the Projects item on /portfolio, and the Platform item on a case-study page
  useLayoutEffect(() => {
    if (onPortfolio) {
      setActiveTab(onCaseStudy ? "platform" : "projects");
    }
  }, [onPortfolio, onCaseStudy]);

  return (
    <>
      <SidebarToggle ref={toggleRef} onToggle={toggleSidebar} isOpen={isOpen} isRTL={isRTL} />
      {isOpen && (
        <div
          className={twMerge(
            `fixed inset-0 z-[996] bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden`,
            isOpen ? 'opacity-100' : 'opacity-0'
          )}
          aria-hidden="true"
          onClick={toggleSidebar}
        />
      )}
      <aside
        id="sidebar-drawer"
        ref={asideRef}
        className={twMerge(
          `sidebar-dark-scope bg-[color:var(--color-bg-sidebar)] backdrop-blur-xl border-r border-[color:var(--color-harsh-border)]`,
          `${DRAWER_NARROW_W} xs:w-[70vw] xsm:w-[60vw] sm:w-[50vw] md:w-[40vw] lg:w-[var(--sidebar-w)] [container-type:size]`,
          `overflow-hidden z-[997] py-0 transition-all duration-[500ms] ease-in-out fixed inset-y-0`,
          `shadow-custom-xl`,
          // Closed drawer is only translated off-canvas below lg; hide it from the Tab order too.
          !isOpen && "max-lg:invisible",
          isRTL
            ? isOpen
              ? "right-0"
              : "translate-x-full lg:right-0 lg:translate-x-0"
            : isOpen
            ? "left-0"
            : "-translate-x-full lg:left-0 lg:translate-x-0",
        )}
        aria-label="Sidebar navigation"
      >
        <div data-sidebar-column className={twMerge(`relative h-[100%] flex flex-col px-[15px] ${COLUMN_TWO_COLUMNS}`)}>
          <div className={twMerge(`shrink-0 flex flex-col justify-center items-center ${HEADER_SPACING} animate-fade-in`)}>
            {/* Photo ring: --ring scales with the viewport height (PHOTO_RING_SIZE, cap = the original 10.5rem); every
                inner size is the original proportion of it (0.3rem border = 1/35, 0.25rem padding = 1/42,
                9rem photo = 6/7, 0.75rem offset = 1/14), so a smaller ring is an exact miniature. */}
            <div data-sidebar-photo className={twMerge(`relative ${PHOTO_RING_SIZE} w-[var(--ring)] h-[var(--ring)] rounded-full border-[length:calc(var(--ring)/35)] border-[color:var(--color-primary)] shadow-glow hover-lift`, HIDE_ON_SHORT)}>
              <div className="w-full h-full rounded-full bg-gradient-primary p-[calc(var(--ring)/42)]">
                <div className="w-full h-full rounded-full bg-[color:var(--color-bg-sidebar)]"></div>
              </div>
              <div
                className={twMerge(
                  `h-[calc(var(--ring)*6/7)] w-[calc(var(--ring)*6/7)] rounded-full absolute top-[calc(var(--ring)/14)] left-[calc(var(--ring)/14)] group [perspective:1000px]`,
                )}
              >
                <div
                  className={twMerge(
                    `relative transition-all duration-[1000ms] [transform-style:preserve-3d] [backface-visibility:hidden] h-full w-full rounded-full flex flex-col justify-center items-center bg-transparent shadow-custom-lg`,
                    isLight
                      ? `[transform:rotateY(180deg)] group-hover:[transform:rotateY(0deg)]`
                      : `group-hover:[transform:rotateY(180deg)]`,
                  )}
                >
                  <div className="absolute inset-0 h-full w-full flex items-center justify-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
                    <Image
                      src={myF1}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={144}
                      height={144}
                      sizes="144px"
                      style={{ objectFit: "contain" }}
                      className="h-full w-full rounded-full"
                      placeholder="blur"
                    />
                  </div>
                  <div className="absolute inset-0 h-full w-full flex items-center justify-center">
                    <Image
                      src={myF2}
                      alt={t("Sidebar.profilePhotoAlt")}
                      width={144}
                      height={144}
                      priority
                      sizes="144px"
                      style={{ objectFit: "contain" }}
                      decoding="async"
                      className="h-full w-full rounded-full"
                      placeholder="blur"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className={twMerge(`flex flex-col items-center justify-center ${NAME_BLOCK_GAP} animate-slide-up`)}>
              {/* Persistent site chrome, not the page's primary heading: a top-level
                  heading here gave every route two. Same classes, so it looks identical. */}
              {/* From lg the sidebar is a share of the viewport width (--sidebar-w: 25vw, xl 20vw, at least
                  20rem in the two-column tier): the name
                  scales with that width (capped at the original size) so it stays on one line.
                  The 1.75vw / 1.4vw factors are tuned to the width of the current English name
                  (about 12.3 x font size); a longer name would wrap again (re-measure if it changes). */}
              <p className={twMerge(`font-[700] text-[1rem] xxs:text-[1.1rem] xs:text-[1.2rem] sm:text-[1.3rem] md:text-[1.4rem] lg:text-[length:min(1.5rem,1.75vw)] xl:text-[length:min(1.6rem,1.4vw)] text-gradient-primary text-center`)}>
                {t("Sidebar.name")}
              </p>
              <div className={twMerge(`flex flex-row items-start justify-center gap-3 xxs:gap-4 xs:gap-4 sm:gap-5 md:gap-5 lg:gap-6`)}>
                <a
                  target="_blank"
                  aria-label={"Visit Facebook Profile"}
                  rel="noopener noreferrer"
                  href="https://www.facebook.com/profile.php?id=61557351968406"
                  className={twMerge(
                    `w-[2.5rem] h-[2.5rem] flex items-center justify-center border-none glass rounded-full hover-lift hover-glow relative group`,
                  )}
                >
                  <Facebook
                    className={twMerge(
                      `w-[1.25rem] h-[1.25rem] cursor-pointer text-[color:var(--color-secondary2)] group-hover:text-[color:var(--color-primary)] transition-colors duration-300`,
                    )}
                  />
                </a>
                <a
                  target="_blank"
                  aria-label={"Visit Linkedin Profile"}
                  rel="noopener noreferrer"
                  href="https://www.linkedin.com/in/mohammad-amwry-2b65a0261"
                  className={twMerge(
                    `w-[2.5rem] h-[2.5rem] flex items-center justify-center border-none glass rounded-full hover-lift hover-glow relative group`,
                  )}
                >
                  <Linkedin
                    className={twMerge(
                      `w-[1.25rem] h-[1.25rem] cursor-pointer text-[color:var(--color-secondary2)] group-hover:text-[color:var(--color-primary)] transition-colors duration-300`,
                    )}
                  />
                </a>
              </div>
            </div>
          </div>
          <nav
            aria-label="Main Navigation"
            className={twMerge(`flex-1 min-h-0 flex flex-col items-start justify-center ${NAV_GAP} ${NAV_TWO_COLUMNS} px-2 animate-slide-up`)}
          >
            {navItems.map((item) => (
              <NavItem
                key={item.id}
                href={onHome ? `#${item.id}` : homeSectionHref(base, item.id)}
                icon={item.icon}
                activeTab={activeTab}
                tabName={item.id}
                t={t}
                isRTL={isRTL}
                onNavigate={() => {
                  // Immediate visual feedback
                  setActiveTab(item.id);
                  // Close on mobile after navigating
                  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                    setIsOpen(false);
                  }
                }}
              />
            ))}
          </nav>
          <div
            className={twMerge(
              // In normal flow as the last row (never absolute), so it can never overlap the nav.
              `shrink-0 w-[100%] h-[40px] ${TOOLBAR_MB} flex flex-row justify-center items-center gap-4 xxs:gap-5 xs:gap-6 sm:gap-7 md:gap-8 lg:gap-10 px-4`,
            )}
          >
            {/* <div className="glass p-2 xxs:p-3 xs:p-4 sm:p-5 md:p-6 rounded-xl hover-lift"> */}
              <ThemeIconToggle />
            {/* </div> */}
            {/* <div className="glass p-2 xxs:p-3 xs:p-4 sm:p-5 md:p-6 rounded-xl hover-lift"> */}
              <LanguageToggle />
            {/* </div> */}
            <CvDownload />
          </div>
        </div>
      </aside>
    </>
  );
};
export default Sidebar;
