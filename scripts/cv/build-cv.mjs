#!/usr/bin/env node
// Builds the CV PDFs (public/files/cv/*.pdf) from scripts/cv/cv.{en,ar}.json with Chromium print-to-PDF.
// Run on Windows: the stylesheet uses the Segoe UI system font (see cv.css).
//
//   PLAYWRIGHT_MODULE=<path to a playwright package> [CHROMIUM_PATH=<chrome.exe>] node scripts/cv/build-cv.mjs
//
// Playwright is not a project dependency (the site does not need it); point PLAYWRIGHT_MODULE at any installed
// copy. Before printing, every content item's `src` IDs must exist in the unified profile (the CV only condenses
// profile facts) and no banned term may appear (client names, unsupported claims). Either failure stops the build.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');
const OUT_DIR = resolve(REPO, 'public/files/cv');
const PROFILE = (lang) => `C:/UNIFI/MY-P-profile/unified-profile.${lang}.md`;
// Never in a public CV: client/platform names, and claims the profile does not support. (Mentoring is
// supported since the owner confirmed it on 2026-11-22: profile LD-1.4.)
const BANNED = [/\batkins\b/i, /\bzain\b/i, /\btaaleem\b/i, /\balef\b/i, /full[\s-]?stack/i,
  /from scratch/i, /live stream/i, /backend (engineer|developer|development)/i, /database/i];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function profileIds(lang) {
  const md = readFileSync(PROFILE(lang), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const ids = new Set();
  for (const m of md.matchAll(/^\s*- \*\*([A-Z]{2}-[0-9]+(?:\.[0-9A-Z][0-9]*)*)/gm)) ids.add(m[1]);
  for (const m of md.matchAll(/^#{3,4}\s+([A-Z]{2}-[0-9]+(?:\.[0-9A-Z][0-9]*)*)\b/gm)) ids.add(m[1]);
  return ids;
}

// Every {src,text} item: IDs known to the profile; every string: no banned term.
function validate(cv) {
  const ids = profileIds(cv.lang);
  const problems = [];
  const walk = (v, path) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
    if (v && typeof v === 'object') {
      if (Array.isArray(v.src)) for (const id of v.src) if (!ids.has(id)) problems.push(`${path}: unknown profile ID ${id}`);
      return Object.entries(v).forEach(([k, x]) => k !== 'src' && walk(x, `${path}.${k}`));
    }
    if (typeof v === 'string') for (const re of BANNED) if (re.test(v)) problems.push(`${path}: banned term ${re} in ${JSON.stringify(v.slice(0, 60))}`);
  };
  walk(cv, cv.lang);
  return problems;
}

function render(cv) {
  const L = cv.labels;
  const c = cv.contact;
  const css = readFileSync(resolve(HERE, 'cv.css'), 'utf8');
  const bullets = (list) => `<ul>${list.map((b) => `<li>${esc(b.text)}</li>`).join('')}</ul>`;
  const host = c.portfolio.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `<!doctype html>
<html lang="${cv.lang}" dir="${cv.dir}"><head><meta charset="utf-8"><title>${esc(cv.title)}</title><style>${css}</style></head>
<body>
<header>
  <h1>${esc(cv.name)}</h1>
  <p class="headline">${esc(cv.headline.text)}</p>
  <div class="contact">
    <span>${esc(c.location)}</span>
    <a class="ltr" href="tel:${esc(c.phone.replace(/\s/g, ''))}">${esc(c.phone)}</a>
    <a class="ltr" href="mailto:${esc(c.email)}">${esc(c.email)}</a>
    <a href="${esc(c.linkedin)}">${esc(c.linkedinLabel)}</a>
    <a class="portfolio" href="${esc(c.portfolio)}">${esc(c.portfolioLabel)}: <span class="ltr">${esc(host)}</span></a>
  </div>
</header>

<section><h2>${esc(L.summary)}</h2><p>${esc(cv.summary.text)}</p></section>

<section><h2>${esc(L.competencies)}</h2>
  <div class="competencies">${cv.competencies.map((x) => `<span>${esc(x.text)}</span>`).join('')}</div>
  <p class="core-stack"><b>${esc(L.coreStack)}:</b> <span class="ltr">${cv.coreStack.text.split(' · ').map((t) => esc(t).replace(/ /g, '&nbsp;')).join(' · ')}</span></p>
</section>

<section><h2>${esc(L.experience)}</h2>
${cv.experience.map((e) => `  <div class="entry">
    <div class="entry-head">
      <div class="entry-title">${esc(e.company)}${e.place ? ` <span class="place">· ${esc(e.place)}</span>` : ''}</div>
      <div class="dates">${esc(e.dates)}</div>
    </div>
    <div class="roles">${esc(e.roles.text)}</div>
    ${bullets(e.bullets)}
  </div>`).join('\n')}
</section>

<section class="page-2"><h2>${esc(L.contributions)}</h2>
  <p class="section-note">${esc(L.contributionsNote)}: <a href="${esc(c.portfolio)}" class="ltr">${esc(host)}</a></p>
${cv.contributions.map((p) => `  <div class="entry contribution">
    <div class="entry-head">
      <div class="entry-title"><span class="ltr">${esc(p.name)}</span> <span class="what">— ${esc(p.what.text)}</span></div>
    </div>
    <div class="roles">${esc(p.role.text)}</div>
    ${bullets(p.bullets)}
    <p class="credit"><b>${esc(L.credit)}:</b> ${esc(p.credit.text)}</p>
  </div>`).join('\n')}
</section>

<section><h2>${esc(L.skills)}</h2>
  <dl class="skills">${cv.skills.map((s) => `<dt>${esc(s.label)}</dt><dd>${esc(s.text)}</dd>`).join('')}</dl>
</section>

<div class="pair">
  <section><h2>${esc(L.education)}</h2><p>${esc(cv.education.text)}</p></section>
  <section><h2>${esc(L.languages)}</h2><p>${cv.languages.map((x) => esc(x.text)).join(' · ')}</p></section>
</div>

<section><h2>${esc(L.references)}</h2>
  <div class="refs">${cv.references.map((r) => `<p class="ref"><span class="ref-name">${esc(r.name)}</span> — ${esc(r.title)} · <span class="ltr">${esc(r.company)}</span><span class="ref-rel"> — ${esc(r.relationship)}</span></p>`).join('')}</div>
</section>
</body></html>`;
}

async function main() {
  const cvs = ['en', 'ar'].map((lang) => JSON.parse(readFileSync(resolve(HERE, `cv.${lang}.json`), 'utf8')));
  const problems = cvs.flatMap(validate);
  if (problems.length) {
    console.error(`CV content check failed:\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  if (!process.env.PLAYWRIGHT_MODULE) {
    console.error('Set PLAYWRIGHT_MODULE to an installed playwright package (not a project dependency).');
    process.exit(1);
  }
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  mkdirSync(OUT_DIR, { recursive: true });
  for (const cv of cvs) {
    const html = resolve(tmpdir(), `cv-${cv.lang}.html`);
    writeFileSync(html, render(cv));
    const page = await browser.newPage();
    await page.goto(pathToFileURL(html).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const out = resolve(OUT_DIR, cv.file);
    await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
    const pages = (readFileSync(out, 'latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
    console.log(`${cv.file}: ${pages} page(s) — preview ${html}`);
    await page.close();
  }
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
