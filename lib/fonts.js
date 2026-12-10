import localFont from "next/font/local";

// Self-hosted fonts, vendored in lib/font-files (variable woff2 from Google
// Fonts, SIL OFL 1.1, see lib/font-files/OFL-*.txt). Local files mean the build
// never depends on reaching Google. One variable file covers every weight the
// components use (400 normal, 500, 600 semibold, 700 bold, 800, 900).
//
// next/font/local applies `declarations` to every face of a call, so each Cairo
// subset is its own call carrying its own unicode-range; `cairo` below merges
// them. The `--font-cairo` stack (latin + arabic) is assembled in globals.css.
// (next/font requires literal option values, so the ranges are inlined.)
// Cairo is not preloaded: with unicode-range the browser then downloads only the
// Cairo files a page actually uses, so English pages fetch no Cairo at all.
// adjustFontFallback is off for Cairo: the generated metric fallback faces have no
// unicode-range, so one listed between the latin and arabic families would catch
// Arabic text before the arabic file is ever requested.
// Cairo needs the latin file as well as the arabic one: Arabic pages contain
// Latin terms (Bootstrap, Next.js), digits, emails and phone numbers.
export const inter = localFont({
  src: "./font-files/Inter-latin-var.woff2",
  weight: "400 900",
  display: "swap",
  variable: "--font-inter",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

const cairoLatin = localFont({
  src: "./font-files/Cairo-latin-var.woff2",
  weight: "400 900",
  display: "swap",
  variable: "--font-cairo-latin",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

const cairoArabic = localFont({
  src: "./font-files/Cairo-arabic-var.woff2",
  weight: "400 900",
  display: "swap",
  variable: "--font-cairo-arabic",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC" }],
});

// Only `.variable` (the class that defines the custom properties) is used.
export const cairo = { variable: `${cairoLatin.variable} ${cairoArabic.variable}` };
