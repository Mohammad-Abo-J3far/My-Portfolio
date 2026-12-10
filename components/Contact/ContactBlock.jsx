"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/lib/i18n-context";
import { twMerge } from "tailwind-merge";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { PHONE_E164, PHONE_DISPLAY, whatsappHref } from "@/lib/site";

const GENERIC_ERROR_KEY = "ContactForm.errorMessage";
const EMAIL_ERROR_KEY = "ContactForm.invalidEmail";

// Maps the API's error strings to translation keys; anything unknown gets the generic message.
const errorMessageKey = (error) => {
  if (error === "Invalid email address") return EMAIL_ERROR_KEY;
  if (error === "Field too long") return "ContactForm.tooLong";
  return GENERIC_ERROR_KEY;
};

export default function ContactBlock({ headingLevel = "h2" }) {
  const { t } = useTranslation();
  const [formValues, setFormValues] = useState({ name: "", email: "", message: "", website: "" });
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState("");
  const [statusKey, setStatusKey] = useState("ContactForm.errorMessage");
  const [emailError, setEmailError] = useState(false);
  const [submitCount, setSubmitCount] = useState(0);
  const statusRef = useRef(null);

  // Move focus to the result after every submit so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (submitCount > 0 && status) statusRef.current?.focus();
  }, [submitCount, status]);

  // The page renders this as the primary heading; the homepage renders it as a section.
  const Heading = headingLevel;
  const SubHeading = headingLevel === "h1" ? "h2" : "h3";

  const whatsappLink = whatsappHref(t("ContactForm.whatsappMessage"));

  const handleChange = (e) => {
    setFormValues({ ...formValues, [e.target.name]: e.target.value });
    if (e.target.name === "email") setEmailError(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setStatus("");
    setEmailError(false);

    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValues),
      });
      if (res.ok) {
        setStatus("success");
        setFormValues({ name: "", email: "", message: "", website: "" });
      } else {
        const data = await res.json().catch(() => ({}));
        const message = errorMessageKey(data?.error);
        setEmailError(message === EMAIL_ERROR_KEY);
        setStatusKey(message);
        setStatus("error");
      }
    } catch {
      setStatusKey(GENERIC_ERROR_KEY);
      setStatus("error");
    } finally {
      setIsSending(false);
      setSubmitCount((n) => n + 1);
    }
  };

  const inputClass =
    "w-full glass border border-[color:var(--color-border)] px-3 xxs:px-4 py-2.5 xxs:py-3 rounded-xl bg-transparent text-[color:var(--color-main)] text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem] placeholder:text-[color:var(--color-main2)] focus:border-[color:var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-primary)]/20 transition-all duration-300";
  const labelClass =
    "block text-[0.8rem] xxs:text-[0.85rem] xs:text-[0.9rem] sm:text-[0.95rem] font-medium text-[color:var(--color-main1)] mb-1.5 xxs:mb-2";

  return (
    <section id="contact" className={twMerge("w-full px-4 xxs:px-6 xs:px-8 sm:px-12 md:px-16 lg:px-20 xl:px-24 min-h-screen py-8 xxs:py-10 xs:py-12 sm:py-16 md:py-20 lg:py-24 relative")}>
      <div className="absolute inset-0 opacity-5" aria-hidden="true">
        <div className="w-full h-full bg-[image:repeating-linear-gradient(45deg,_var(--color-success)_0,_var(--color-success)_1px,_transparent_1px,_transparent_30px)]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-8 xxs:mb-10 xs:mb-12 sm:mb-14 md:mb-16 animate-fade-in">
          <Heading className="text-[1.75rem] xxs:text-[2rem] xs:text-[2.25rem] sm:text-[2.5rem] md:text-[2.75rem] lg:text-[3rem] xl:text-[3.5rem] font-bold text-gradient-primary mb-3 xxs:mb-4 xs:mb-4 sm:mb-5">
            {t("Contact.contact")}
          </Heading>
          <div className="w-16 xxs:w-20 xs:w-24 sm:w-28 h-1 bg-gradient-primary mx-auto mb-4 xxs:mb-5 xs:mb-6"></div>
          <p className="text-[color:var(--color-main1)] text-[0.9rem] xxs:text-[0.95rem] xs:text-[1rem] sm:text-[1.05rem] md:text-[1.1rem] lg:text-[1.15rem] max-w-2xl mx-auto">
            {t("Contact.intro.text")}
          </p>
          {/* What I want to do in those roles (SU-4): shown here only, next to the target roles (ID-6). */}
          <p className="mt-2 xxs:mt-3 text-[color:var(--color-main2)] text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem] md:text-[1.05rem] max-w-2xl mx-auto">
            {t("Contact.goal.text")}
          </p>
          {/* SU-5. The references themselves (names, roles) are in the CV only, never on the website. */}
          <p className="mt-2 xxs:mt-3 text-[color:var(--color-main2)] text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem] md:text-[1.05rem] max-w-2xl mx-auto">
            {t("Contact.references.text")}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 xxs:gap-7 xs:gap-8 sm:gap-10">
          <div className="glass rounded-2xl p-4 xxs:p-5 xs:p-6 sm:p-7 md:p-8 animate-slide-up min-w-0">
            <div className="flex items-center gap-2 xxs:gap-3 mb-4 xxs:mb-5 xs:mb-6">
              <Send className="w-5 h-5 xxs:w-6 xxs:h-6 text-[color:var(--color-primary)]" aria-hidden="true" />
              <SubHeading className="text-[1.1rem] xxs:text-[1.2rem] xs:text-[1.3rem] sm:text-[1.4rem] md:text-[1.5rem] font-semibold text-[color:var(--color-main)]">
                {t("ContactForm.sendMessage")}
              </SubHeading>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 xxs:space-y-5 xs:space-y-6">
              {/* Honeypot: hidden from real users, bots fill it */}
              <div aria-hidden="true" className="sr-only">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off"
                  value={formValues.website} onChange={handleChange} />
              </div>

              <div>
                <label htmlFor="name" className={labelClass}>{t("ContactForm.fullName")} *</label>
                <input id="name" name="name" type="text" autoComplete="name"
                  placeholder={t("ContactForm.fullNamePlaceholder")}
                  value={formValues.name} onChange={handleChange}
                  className={inputClass} required aria-required="true" />
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>{t("ContactForm.email")} *</label>
                <input id="email" name="email" type="email" autoComplete="email"
                  placeholder={t("ContactForm.emailPlaceholder")}
                  value={formValues.email} onChange={handleChange}
                  className={inputClass} required aria-required="true"
                  aria-invalid={emailError ? "true" : undefined}
                  aria-describedby={emailError ? "email-error" : undefined} />
                {emailError && (
                  <p id="email-error" className="mt-1.5 text-[0.85rem] text-[color:var(--color-error-text)]">
                    {t(EMAIL_ERROR_KEY)}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="message" className={labelClass}>{t("ContactForm.message")} *</label>
                <textarea id="message" name="message" rows={4}
                  placeholder={t("ContactForm.messagePlaceholder")}
                  value={formValues.message} onChange={handleChange}
                  className={twMerge(inputClass, "resize-none")} required aria-required="true" />
              </div>

              <button type="submit" disabled={isSending}
                aria-label={t("ContactForm.sendMessageLabel")}
                className="w-full bg-gradient-primary text-[color:var(--color-sendMessageLabel)] px-4 xxs:px-5 xs:px-6 py-3 xxs:py-3.5 sm:py-4 rounded-xl font-semibold hover-lift hover-glow transition-all duration-300 shadow-custom-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-[0.85rem] xxs:text-[0.9rem] xs:text-[0.95rem] sm:text-[1rem] ring-1 ring-white/20 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] disabled:bg-[color:var(--surface-color)] disabled:text-[color:var(--color-main)] disabled:border disabled:border-[color:var(--color-border)]">
                <Send className="w-4 h-4 xxs:w-5 xxs:h-5" aria-hidden="true" />
                {isSending ? t("ContactForm.sending") : t("ContactForm.sendButton")}
              </button>
            </form>

            {status && (
              <div ref={statusRef} tabIndex={-1}
                role={status === "success" ? "status" : "alert"}
                className={twMerge(
                  "mt-4 p-4 border rounded-xl animate-fade-in focus:outline-none",
                  status === "success"
                    ? "bg-[color:var(--color-success-bg)] border-[color:var(--color-success)]"
                    : "bg-[color:var(--color-error-bg)] border-[color:var(--color-error)]",
                )}>
                <p className={status === "success" ? "text-[color:var(--color-success-text)] font-medium" : "text-[color:var(--color-error-text)] font-medium"}>
                  {status === "success" ? t("ContactForm.successMessage") : t(statusKey)}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6 animate-scale-in min-w-0">
            <div className="glass rounded-2xl p-4 xxs:p-5 xs:p-6 sm:p-7 md:p-8 max-w-full">
              <SubHeading className="text-2xl font-semibold text-[color:var(--color-main)] mb-6">
                {t("ContactForm.contactInfo")}
              </SubHeading>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-white" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[color:var(--color-main2)] text-sm">{t("ContactForm.emailLabel")}</p>
                    <a href="mailto:mohammadalmwry@gmail.com"
                      className="text-[color:var(--color-main)] font-medium hover:text-[color:var(--color-primary-text)] transition-colors break-words">
                      mohammadalmwry@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-white" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[color:var(--color-main2)] text-sm">{t("ContactForm.phoneLabel")}</p>
                    <a href={`tel:${PHONE_E164}`} dir="ltr"
                      className="text-[color:var(--color-main)] font-medium hover:text-[color:var(--color-primary-text)] transition-colors">
                      {PHONE_DISPLAY}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-white" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[color:var(--color-main2)] text-sm">{t("ContactForm.locationLabel")}</p>
                    <p className="text-[color:var(--color-main)] font-medium">{t("ContactForm.locationValue")}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-4 xxs:p-5 xs:p-6 sm:p-7 md:p-8 max-w-full text-center">
              <SubHeading className="text-xl font-semibold text-[color:var(--color-main)] mb-4">
                {t("ContactForm.quickContact")}
              </SubHeading>
              <p className="text-[color:var(--color-main2)] mb-6">{t("ContactForm.quickContactDesc")}</p>
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer"
                aria-label={t("ContactForm.whatsappLabel")}
                className="bg-gradient-accent-fill text-[color:var(--color-whatsappLabel)] px-8 py-4 rounded-xl font-semibold hover-lift hover-glow transition-all duration-300 shadow-custom-lg inline-flex items-center gap-3 ring-1 ring-white/25 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
                <span className="text-2xl" aria-hidden="true">💬</span>
                {t("ContactForm.whatsapp")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
