"use client";

import { useTranslation } from "@/lib/i18n-context";
import { usePathname } from "next/navigation";
import { resolveLocale, homeSectionHref, PHONE_DISPLAY } from "@/lib/site";
import { twMerge } from "tailwind-merge";
import { Facebook, Linkedin, Mail, Phone, MapPin, Heart, Code, Coffee } from "lucide-react";

const Footer = ({ isRTL }) => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const { pathname, base } = resolveLocale(usePathname());
  const onHome = pathname === "/" || pathname === base;
  const anchor = (id) => (onHome ? `#${id}` : homeSectionHref(base, id));

  const socialLinks = [
    {
      href: "https://www.facebook.com/profile.php?id=61557351968406",
      icon: Facebook,
      label: "Facebook",
      color: "hover:text-blue-600"
    },
    {
      href: "https://www.linkedin.com/in/mohammad-amwry-2b65a0261",
      icon: Linkedin,
      label: "LinkedIn",
      color: "hover:text-blue-500"
    },
    {
      href: "mailto:mohammadalmwry@gmail.com",
      icon: Mail,
      label: "Email",
      color: "hover:text-green-500"
    }
  ];

  const quickLinks = [
    { href: anchor("home"), label: t("Sidebar.home") },
    { href: anchor("about"), label: t("Sidebar.about") },
    { href: anchor("experience"), label: t("Sidebar.experience") },
    { href: `${base}/portfolio`, label: t("Sidebar.projects") },
    { href: anchor("contact"), label: t("Sidebar.contact") }
  ];

  return (
    <footer
      className={twMerge(
        `relative z-0 bg-[color:var(--color-bg-footer)] border-t border-[color:var(--color-border-footer)]`,
        `backdrop-blur-xl`,
        isRTL
          ? "mr-0 lg:mr-[var(--sidebar-w)] border-r border-[color:var(--color-harsh-border)]"
          : "ml-0 lg:ml-[var(--sidebar-w)] border-l border-[color:var(--color-harsh-border)]"
      )}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full bg-[image:repeating-linear-gradient(45deg,_var(--color-primary)_0,_var(--color-primary)_1px,_transparent_1px,_transparent_20px)]" />
      </div>

      <div className="relative px-4 xxs:px-6 xs:px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 py-8 xxs:py-10 xs:py-12 sm:py-14 md:py-16">
        <div className="max-w-6xl mx-auto">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 xxs:gap-7 xs:gap-8 sm:gap-10 mb-6 xxs:mb-7 xs:mb-8">
            
            {/* About Section */}
            <div className="lg:col-span-2 animate-fade-in">
              <h3 className="text-[1rem] xxs:text-[1.1rem] xs:text-[1.15rem] sm:text-[1.2rem] md:text-[1.25rem] font-bold text-gradient-primary mb-3 xxs:mb-4">
                {t("Sidebar.name")}
              </h3>
              <div className="flex items-center gap-2 text-[color:var(--color-main2)] mb-2 text-[0.8rem] xxs:text-[0.85rem] xs:text-[0.9rem] sm:text-[0.95rem]">
                <MapPin className="w-3 h-3 xxs:w-4 xxs:h-4 text-[color:var(--color-primary)]" />
                <span>{t("ContactForm.locationValue")}</span>
              </div>
              <div className="flex items-center gap-2 text-[color:var(--color-main2)] text-[0.8rem] xxs:text-[0.85rem] xs:text-[0.9rem] sm:text-[0.95rem]">
                <Phone className="w-3 h-3 xxs:w-4 xxs:h-4 text-[color:var(--color-primary)]" />
                <span dir="ltr">{PHONE_DISPLAY}</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="animate-slide-up">
              <h4 className="text-[0.9rem] xxs:text-[0.95rem] xs:text-[1rem] sm:text-[1.05rem] md:text-[1.1rem] font-semibold text-[color:var(--color-main)] mb-3 xxs:mb-4">
                {t("Footer.quickLinks")}
              </h4>
              <ul className="space-y-1.5 xxs:space-y-2">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-[color:var(--color-main2)] hover:text-[color:var(--color-primary-text)] transition-colors duration-300 hover:translate-x-1 inline-block text-[0.8rem] xxs:text-[0.85rem] xs:text-[0.9rem] sm:text-[0.95rem]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social Links */}
            <div className="animate-scale-in">
              <h4 className="text-[0.9rem] xxs:text-[0.95rem] xs:text-[1rem] sm:text-[1.05rem] md:text-[1.1rem] font-semibold text-[color:var(--color-main)] mb-3 xxs:mb-4">
                {t("Footer.connect")}
              </h4>
              <div className="flex flex-col gap-2 xxs:gap-3">
                {socialLinks.map((social, index) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={index}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={twMerge(
                        "flex items-center gap-2 xxs:gap-3 text-[color:var(--color-main2)] transition-all duration-300 hover-lift text-[0.8rem] xxs:text-[0.85rem] xs:text-[0.9rem] sm:text-[0.95rem]",
                        social.color
                      )}
                    >
                      <Icon className="w-4 h-4 xxs:w-5 xxs:h-5" />
                      <span>{social.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-[color:var(--color-harsh-border)] pt-6 xxs:pt-7 xs:pt-8">
            
            {/* Bottom Section */}
            <div className="flex flex-col lg:flex-row lg:justify-between items-center gap-3 xxs:gap-4">
              
              {/* Copyright */}
              <div className="flex flex-col lg:flex-row items-center gap-1 xxs:gap-2 text-[color:var(--color-main2)] text-[0.75rem] xxs:text-[0.8rem] xs:text-[0.85rem] sm:text-[0.9rem] text-center lg:text-left">
                <span>© {currentYear} {t("Footer.copyright")}</span>
                <span className="flex items-center gap-1">
                  {t("Footer.madeWith")} <Heart className="w-3 h-3 xxs:w-4 xxs:h-4 text-red-500 motion-safe:animate-pulse" /> {t("Footer.and")} 
                  <Coffee className="w-3 h-3 xxs:w-4 xxs:h-4 text-amber-600" />
                </span>
              </div>

              {/* Tech Stack */}
              <div className="flex items-center gap-1 xxs:gap-2 text-[color:var(--color-main2)]">
                <Code className="w-3 h-3 xxs:w-4 xxs:h-4 text-[color:var(--color-primary)]" />
                <span className="text-[0.75rem] xxs:text-[0.8rem] xs:text-[0.85rem] sm:text-[0.9rem]">{t("Footer.builtWith")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
