// The global stylesheet is imported here, not in components/DocumentShell: Next 13.5
// attributes a CSS file to only one entry, and from DocumentShell it landed on
// app/[locale]/layout alone (entryCSSFiles["app/not-found"] was []), so the
// production 404 rendered with no stylesheet. Every route, `/_not-found`
// included, passes through this layout.
import "@/styles/globals.css";

/**
 * Pass-through root layout.
 *
 * Next 13 only builds its `/_not-found` route -- the one that renders
 * `app/not-found.js` with a real 404 status and server-rendered HTML -- when a
 * layout and a not-found file exist at the literal app root. But the root layout
 * receives no route params, so if it owned <html> it could not set
 * lang/dir from the URL without going dynamic via headers().
 *
 * So this layer is transparent, and <html>/<body> are rendered one level down by
 * `components/DocumentShell`, which both `app/[locale]/layout.js` and
 * `app/not-found.js` mount. The streamed output therefore still contains exactly
 * one <html> and one <body>, which is what Next actually validates.
 */
export default function RootLayout({ children }) {
  return children;
}
