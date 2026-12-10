"use client";
import NextNProgressClient from "@/components/helper/NextNProgressClient";
import { useState, useEffect } from "react";
import useDirection from "@/hooks/useDirection";
import { useTranslation } from "@/lib/i18n-context";
import Sidebar from "@/components/Layout/Sidebar";
import Footer from "@/components/Layout/Footer";
import { twMerge } from "tailwind-merge";
import { ArrowUp } from "lucide-react";

const SidePattern = ({ position, isRTL }) => (
  <div
    className={twMerge(
      `fixed z-10 top-0 ${position}-0 inset-y-0 w-[3vw] border-x border-[color:var(--color-harsh-border)]`,
      `bg-[image:repeating-linear-gradient(405deg,_var(--pattern-fg)_0,_var(--pattern-fg)_0.05rem,_transparent_0,_transparent_50%)]`,
      `bg-[size:0.55vw_0.55vw] bg-fixed max-lg:hidden`,
      isRTL ? "mr-[var(--sidebar-w)]" : "ml-[var(--sidebar-w)]",
    )}
  />
);

const Layout = ({ children, isRTL: isRTLProp = false }) => {
  const { t } = useTranslation();
  // Initialised from the server-known direction (DocumentShell computes it from the
  // route's locale) so /ar first-paints RTL instead of flashing LTR until the
  // useDirection corrects it post-hydration.
  const { isRTL } = useDirection(isRTLProp);
  const [isOpen, setIsOpen] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [belowLg, setBelowLg] = useState(false);

  // Track the drawer breakpoint (Tailwind `lg`) so `inert` only applies while the
  // mobile drawer is open; the sidebar is a static column from `lg` up.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setBelowLg(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  // React 18 does not know the `inert` prop, so set it as a plain attribute.
  const inertProps = isOpen && belowLg ? { inert: "" } : {};

  useEffect(() => {
    const handleScroll = () => {
      if (typeof window !== "undefined") {
        setShowButton(window.scrollY > 100);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <a href="#main-content" {...inertProps} className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-[color:var(--color-primary-fill)] text-white px-4 py-2 rounded z-[9999]">
        {t("Layout.skipToContent")}
      </a>
      
      <Sidebar setIsOpen={setIsOpen} isOpen={isOpen} isRTL={isRTLProp} />
      
      <div
        {...inertProps}
        className={twMerge(
          `relative z-0 bg-[color:var(--color-bg)] min-h-screen`,
          isRTL
            ? "mr-0 lg:mr-[var(--sidebar-w)]"
            : "ml-0 lg:ml-[var(--sidebar-w)]",
        )}
      >
        <SidePattern position="right" isRTL={isRTL} />
        <SidePattern position="left" isRTL={isRTL} />
        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
      </div>
      
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t("Layout.backToTop")}
        type="button"
        {...inertProps}
        className={twMerge(
          `fixed z-50 bottom-[2rem] w-[3rem] h-[3rem] flex items-center justify-center border-none`,
          `bg-[color:var(--color-primary)] rounded-full transition-all duration-300 hover-lift hover-glow shadow-custom-lg`,
          `focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[color:var(--color-primary)]`,
          isRTL ? "left-[4vw]" : "right-[4vw]",
          showButton ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[5rem] pointer-events-none",
        )}
      >
        <ArrowUp className="w-[1.5rem] h-[1.5rem] text-white" aria-hidden="true" />
      </button>
      
      <div className="contents" {...inertProps}>
        <Footer isRTL={isRTL} />
      </div>
      <NextNProgressClient />
    </>
  );
};

export default Layout;
