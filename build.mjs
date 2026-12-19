#!/usr/bin/env node
/**
 * Zero-dependency static site generator for Open Door Community Church (odcc.la).
 * Run: node build.mjs
 * Output: ./dist/
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.join(__dirname, "src");
const DIST_DIR = path.join(__dirname, "dist");

function readArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : null;
}

const rawBase = readArg("--base") ?? process.env.BASE_PATH ?? "";
const BASE = rawBase === "/" ? "" : rawBase.replace(/\/+$/, "");
const SITE_URL_OVERRIDE = readArg("--site-url") ?? process.env.SITE_URL ?? "";

const site = JSON.parse(fs.readFileSync(path.join(SRC_DIR, "data", "site.json"), "utf8"));
if (SITE_URL_OVERRIDE) {
  site.url = SITE_URL_OVERRIDE.replace(/\/+$/, "");
}
const sermons = JSON.parse(fs.readFileSync(path.join(SRC_DIR, "data", "sermons.json"), "utf8"));

function withBase(urlPath) {
  if (!BASE) return urlPath;
  if (!urlPath.startsWith("/") || urlPath.startsWith("//")) return urlPath;
  if (urlPath === BASE || urlPath.startsWith(`${BASE}/`)) return urlPath;
  return `${BASE}${urlPath}`;
}

function prefixRootPaths(html) {
  if (!BASE) return html;
  return html
    .replace(/\b(href|src)="(\/(?!\/)[^"]*)"/g, (_, attr, val) => `${attr}="${withBase(val)}"`)
    .replace(/url\('(\/(?!\/)[^']*)'\)/g, (_, val) => `url('${withBase(val)}')`);
}

const ICONS = {
  search: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  close: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  caret: `<svg class="nav-caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="2.5 4.5 6 8 9.5 4.5"/></svg>`,
  chevLeft: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevRight: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`,
  arrowRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  clock: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  pin: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  play: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  grid: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  list: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  facebook: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z"/></svg>`,
  instagram: `<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M128 23.064c34.177 0 38.225.13 51.722.745 12.48.57 19.258 2.655 23.769 4.408 5.974 2.322 10.238 5.096 14.717 9.575s7.253 8.743 9.575 14.717c1.753 4.511 3.838 11.289 4.408 23.768.615 13.498.745 17.546.745 51.723s-.13 38.226-.745 51.723c-.57 12.48-2.655 19.257-4.408 23.768-2.322 5.974-5.096 10.239-9.575 14.718s-8.743 7.253-14.717 9.574c-4.511 1.753-11.289 3.839-23.769 4.408-13.495.616-17.543.746-51.722.746s-38.228-.13-51.723-.746c-12.48-.57-19.257-2.655-23.768-4.408-5.974-2.321-10.239-5.095-14.718-9.574-4.479-4.48-7.253-8.744-9.574-14.718-1.753-4.51-3.839-11.288-4.408-23.768-.616-13.497-.746-17.545-.746-51.723s.13-38.225.746-51.722c.57-12.48 2.655-19.258 4.408-23.769 2.321-5.974 5.095-10.238 9.574-14.717 4.48-4.48 8.744-7.253 14.718-9.575 4.51-1.753 11.288-3.838 23.768-4.408 13.497-.615 17.545-.745 51.723-.745M128 0C93.237 0 88.878.147 75.226.77c-13.625.622-22.93 2.786-31.071 5.95-8.418 3.271-15.556 7.648-22.672 14.764S9.991 35.738 6.72 44.155C3.555 52.297 1.392 61.602.77 75.226.147 88.878 0 93.237 0 128s.147 39.122.77 52.774c.622 13.625 2.785 22.93 5.95 31.071 3.27 8.417 7.647 15.556 14.763 22.672s14.254 11.492 22.672 14.763c8.142 3.165 17.446 5.328 31.07 5.95 13.653.623 18.012.77 52.775.77s39.122-.147 52.774-.77c13.624-.622 22.929-2.785 31.07-5.95 8.418-3.27 15.556-7.647 22.672-14.763s11.493-14.254 14.764-22.672c3.164-8.142 5.328-17.446 5.95-31.07.623-13.653.77-18.012.77-52.775s-.147-39.122-.77-52.774c-.622-13.624-2.786-22.929-5.95-31.07-3.271-8.418-7.648-15.556-14.764-22.672S220.262 9.99 211.845 6.72c-8.142-3.164-17.447-5.328-31.071-5.95C167.122.147 162.763 0 128 0m0 62.27c-36.302 0-65.73 29.43-65.73 65.73s29.428 65.73 65.73 65.73c36.301 0 65.73-29.428 65.73-65.73 0-36.301-29.429-65.73-65.73-65.73m0 108.397c-23.564 0-42.667-19.103-42.667-42.667S104.436 85.333 128 85.333s42.667 19.103 42.667 42.667-19.103 42.667-42.667 42.667m83.686-110.994c0 8.484-6.876 15.36-15.36 15.36s-15.36-6.876-15.36-15.36 6.877-15.36 15.36-15.36 15.36 6.877 15.36 15.36"/></svg>`,
  youtube: `<svg width="22" height="22" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><path d="M47.522 14.4s-.469-3.309-1.913-4.762c-1.828-1.913-3.872-1.922-4.809-2.035C34.088 7.116 24.009 7.116 24.009 7.116h-.018s-10.079 0-16.791.487c-.938.113-2.981.122-4.809 2.035C.947 11.091.488 14.4.488 14.4S0 18.291 0 22.172v3.638c0 3.881.478 7.772.478 7.772s.469 3.309 1.903 4.762c1.828 1.913 4.228 1.847 5.297 2.053 3.844.366 16.322.478 16.322.478s10.088-.019 16.8-.497c.938-.113 2.981-.122 4.809-2.034 1.444-1.453 1.913-4.762 1.913-4.762S48 29.7 48 25.81v-3.638c0-3.881-.478-7.772-.478-7.772zM19.041 30.225V16.735l12.965 6.768-12.965 6.722z"/></svg>`,
  spotify: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zm5.508 17.302a.748.748 0 01-1.03.248c-2.82-1.724-6.368-2.114-10.548-1.158a.75.75 0 11-.334-1.462c4.574-1.046 8.498-.596 11.664 1.34a.75.75 0 01.248 1.032zm1.47-3.27a.937.937 0 01-1.288.308c-3.228-1.984-8.15-2.558-11.968-1.4a.938.938 0 11-.544-1.794c4.36-1.324 9.782-.682 13.492 1.598a.937.937 0 01.308 1.288zm.126-3.404c-3.872-2.3-10.26-2.512-13.956-1.39a1.124 1.124 0 11-.652-2.152c4.244-1.288 11.298-1.04 15.754 1.606a1.124 1.124 0 01-1.146 1.936z"/></svg>`,
};

function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&middot;/g, "·")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&rsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function isNavActive(item, currentPath) {
  if (item.href === currentPath) return true;
  if (item.children?.some((c) => c.href === currentPath)) return true;
  if (item.href === "/sermons/" && currentPath.startsWith("/sermons/")) return true;
  if (item.href === "/community/" && (currentPath.startsWith("/events/") || currentPath === "/ministries/" || currentPath === "/prayer/")) return true;
  return false;
}

function renderTopbar(currentPath) {
  const navHtml = site.nav
    .map((item) => {
      const active = isNavActive(item, currentPath) ? " is-active" : "";
      if (item.children?.length) {
        const sub = item.children
          .map(
            (c) =>
              `<li class="${c.href === currentPath ? "is-active" : ""}"><a href="${c.href}"${c.href === currentPath ? ' aria-current="page"' : ""}>${esc(c.label)}</a></li>`
          )
          .join("");
        return `<li class="${active.trim()}"><a href="${item.href}"${item.href === currentPath ? ' aria-current="page"' : ""}>${esc(item.label)}${ICONS.caret}</a><ul class="sub-menu">${sub}</ul></li>`;
      }
      return `<li class="${active.trim()}"><a href="${item.href}"${item.href === currentPath ? ' aria-current="page"' : ""}>${esc(item.label)}</a></li>`;
    })
    .join("");

  return `
  <div class="site-topbar">
    <div class="header-bar">
      <a class="brand-logo" href="/" aria-label="${esc(site.name)} — Home">
        <img src="/assets/img/odcc-logo-white.png" alt="" width="38" height="38" />
        <span class="brand-logo__text">${esc(site.shortName)}</span>
      </a>
      <div class="header-controls">
        <nav class="primary-nav" aria-label="Main navigation">
          <ul>${navHtml}</ul>
        </nav>
        <button type="button" class="search-trigger" data-search-open aria-label="Search site">
          ${ICONS.search}
          <span class="search-trigger__label">Search</span>
          <kbd>/</kbd>
        </button>
        <button type="button" class="icon-btn menu-toggle" data-drawer-open aria-label="Open menu" aria-controls="nav-drawer" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </div>`;
}

function renderDrawer(currentPath) {
  const quick = site.drawerQuickLinks
    .map((l) => `<li><a href="${l.href}">${esc(l.label)} &rarr;</a></li>`)
    .join("");
  const nav = site.nav
    .map((item) => {
      const sub = item.children?.length
        ? `<ul class="drawer-subnav">${item.children
            .map((c) => `<li><a href="${c.href}"${c.href === currentPath ? ' aria-current="page"' : ""}>${esc(c.label)}</a></li>`)
            .join("")}</ul>`
        : "";
      return `<li><a href="${item.href}"${item.href === currentPath ? ' aria-current="page"' : ""}>${esc(item.label)}</a>${sub}</li>`;
    })
    .join("");

  return `
  <div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>
  <aside id="nav-drawer" class="nav-drawer" aria-label="Mobile navigation" aria-hidden="true">
    <div class="drawer-top">
      <div class="drawer-close-row">
        <span class="drawer-brand">${esc(site.shortName)}</span>
        <button type="button" class="icon-btn" data-drawer-close aria-label="Close menu">${ICONS.close}</button>
      </div>
      <ul class="drawer-quicklinks">${quick}</ul>
    </div>
    <ul class="drawer-nav">${nav}</ul>
    <div class="drawer-search">
      <button type="button" data-search-open>
        <span>Search site&hellip;</span>
        ${ICONS.search}
      </button>
    </div>
  </aside>`;
}

function renderSearchModal() {
  return `
  <div id="search-modal" class="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-modal-label" aria-hidden="true">
    <div class="search-modal__panel">
      <div class="search-modal__bar">
        <span aria-hidden="true">${ICONS.search}</span>
        <label id="search-modal-label" for="site-search-input" class="sr-only">Search Open Door Community Church</label>
        <input id="site-search-input" class="search-modal__input" type="search" placeholder="Search pages, sermons, beliefs, or events…" autocomplete="off" />
        <button type="button" class="search-modal__close" data-search-close aria-label="Close search">${ICONS.close}</button>
      </div>
      <div id="site-search-results" class="search-modal__results">
        <p class="search-modal__hint">Type to search pages, ministries, beliefs, events, or sermons&hellip;</p>
      </div>
      <div class="search-modal__footer">
        <div class="search-modal__keys">
          <span><kbd>&uarr;</kbd><kbd>&darr;</kbd> Navigate</span>
          <span><kbd>&crarr;</kbd> Open</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
        <span>${esc(site.shortName)}</span>
      </div>
    </div>
  </div>`;
}

function renderFooter() {
  const year = new Date().getFullYear();
  const exploreLinks = [
    { label: "About", href: "/about/" },
    { label: "Our Beliefs", href: "/our-beliefs/" },
    { label: "Our Leaders", href: "/our-leaders/" },
    { label: "Community", href: "/community/" },
    { label: "Sermons", href: "/sermons/" },
    { label: "Connect", href: "/connect/" },
    { label: "Give", href: "/give/" },
    { label: "Ministries", href: "/ministries/" },
  ];

  const linksHtml = exploreLinks
    .map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`)
    .join("");

  return `
  <footer class="site-footer">
    <div class="footer-grid">
      <div>
        <a class="footer-brand" href="/">
          <img src="/assets/img/odcc-logo-white.png" alt="" width="36" height="36" />
          <span>${esc(site.name)}</span>
        </a>
        <p class="footer-mission">${esc(site.mission)}</p>
        <div class="footer-social">
          <a href="${site.social.facebook}" target="_blank" rel="noopener noreferrer" aria-label="Facebook">${ICONS.facebook}</a>
          <a href="${site.social.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">${ICONS.instagram}</a>
          <a href="${site.social.youtube}" target="_blank" rel="noopener noreferrer" aria-label="YouTube">${ICONS.youtube}</a>
        </div>
      </div>

      <div>
        <h2 class="footer-col-title">Explore</h2>
        <ul class="footer-links">${linksHtml}</ul>
      </div>

      <div>
        <h2 class="footer-col-title">Visit &amp; Contact</h2>
        <div class="footer-contact">
          <p><strong>Sundays at 11:00 AM</strong><br />
            <a href="${site.address.mapsLink}" target="_blank" rel="noopener noreferrer">${esc(site.address.street)}<br />${esc(site.address.cityStateZip)}</a>
          </p>
          <p>Email: <a href="mailto:${site.email}">${esc(site.email)}</a></p>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; ${year} ${esc(site.name)}. All rights reserved.</p>
      <p>${esc(site.location)}</p>
    </div>
  </footer>`;
}

function renderLayout({
  title,
  description,
  currentPath,
  isHome = false,
  bannerTitle = "",
  bannerEyebrow = "",
  bannerLead = "",
  bannerBg = "",
  subNav = null,
  mainHtml,
}) {
  const fullTitle = title ? `${title} — ${site.fullTitle}` : site.fullTitle;
  const desc = description || site.mission;
  const canonical = `${site.url}${currentPath === "/" ? "/" : currentPath}`;

  let headerInner;
  if (isHome) {
    const slides = site.heroSlides
      .map(
        (s, i) =>
          `<div class="hero-slide${i === 0 ? " is-active" : ""}"><img src="${s.src}" alt="${esc(s.alt)}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} /></div>`
      )
      .join("");
    const dots = site.heroSlides
      .map(
        (_, i) =>
          `<button type="button" class="carousel-dot${i === 0 ? " is-active" : ""}" aria-label="Show slide ${i + 1}" aria-current="${i === 0 ? "true" : "false"}"></button>`
      )
      .join("");
    const totalSlides = String(site.heroSlides.length).padStart(2, "0");

    headerInner = `
    <header class="site-header site-header--home">
      <div class="hero-carousel" data-carousel aria-hidden="true">
        ${slides}
      </div>
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="hero-content">
        <div class="hero-badge">
          <span class="hero-badge__dot" aria-hidden="true"></span>
          <span>${esc(site.location)} &middot; Sundays at 11 AM</span>
        </div>
        <h1>${esc(site.tagline)}</h1>
        <p>${esc(site.mission)}</p>
        <div class="hero-actions">
          <a class="btn-hero" href="/about/">Plan Your Visit</a>
          <a class="btn-hero-ghost" href="/sermons/">${ICONS.play}<span>Listen to Sermons</span></a>
        </div>
      </div>
      <div class="hero-bottom-bar">
        <div class="hero-bottom-bar__inner">
          <div class="carousel-dots">${dots}</div>
          <div class="carousel-nav">
            <span class="carousel-counter" data-carousel-counter>01 / ${totalSlides}</span>
            <button type="button" class="carousel-arrow" data-carousel-prev aria-label="Previous photo">${ICONS.chevLeft}</button>
            <button type="button" class="carousel-arrow" data-carousel-next aria-label="Next photo">${ICONS.chevRight}</button>
          </div>
        </div>
      </div>
    </header>`;
  } else {
    const styleAttr = bannerBg ? ` style="background-image: url('${bannerBg}')"` : "";
    const bgClass = bannerBg ? " has-banner-bg" : "";
    headerInner = `
    <header class="site-header site-header--subpage${bgClass}"${styleAttr}>
      <div class="subpage-banner">
        ${bannerEyebrow ? `<p class="subpage-banner__eyebrow">${esc(bannerEyebrow)}</p>` : ""}
        <h1>${esc(bannerTitle || title)}</h1>
        ${bannerLead ? `<p class="subpage-banner__lead">${esc(bannerLead)}</p>` : ""}
      </div>
    </header>`;
  }

  const subNavHtml = subNav
    ? `<nav class="subpage-nav" aria-label="Section navigation"><ul>${subNav
        .map(
          (item) =>
            `<li class="${item.href === currentPath ? "is-active" : ""}"><a href="${item.href}"${
              item.href === currentPath ? ' aria-current="page"' : ""
            }>${esc(item.label)}</a></li>`
        )
        .join("")}</ul></nav>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:site_name" content="${esc(site.fullTitle)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:title" content="${esc(fullTitle)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:image" content="${site.url}/assets/img/hero-1.jpg" />
  <link rel="icon" type="image/png" href="/assets/img/favicon.png" />
  <link rel="stylesheet" href="/assets/fonts/fonts.css" />
  <link rel="stylesheet" href="/assets/css/styles.css" />
</head>
<body data-base="${esc(BASE)}">
  <a class="skip-link" href="#main-content">Skip to content</a>
  ${renderTopbar(currentPath)}
  ${renderDrawer(currentPath)}
  ${renderSearchModal()}
  ${headerInner}
  ${subNavHtml}
  <main id="main-content">
    ${mainHtml}
  </main>
  ${renderFooter()}
  <script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
}

function writePage(urlPath, html) {
  let outFile;
  if (urlPath === "/") {
    outFile = path.join(DIST_DIR, "index.html");
  } else if (urlPath.endsWith(".html")) {
    outFile = path.join(DIST_DIR, urlPath.replace(/^\/+/, ""));
  } else {
    const clean = urlPath.replace(/^\/+|\/+$/g, "");
    outFile = path.join(DIST_DIR, clean, "index.html");
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, prefixRootPaths(html), "utf8");
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

/* ==========================================================================
   Build Pipeline
   ========================================================================== */

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });
copyDir(path.join(SRC_DIR, "assets"), path.join(DIST_DIR, "assets"));

const searchEntries = [];
const sitemapUrls = [];

function registerPage({ url, title, type, text, html, inSitemap = true }) {
  writePage(url, html);
  if (inSitemap && !url.endsWith("404.html")) {
    sitemapUrls.push(`${site.url}${url}`);
  }
  if (text !== null) {
    const clean = stripTags(text);
    searchEntries.push({
      url: withBase(url),
      title,
      type,
      excerpt: clean.slice(0, 165) + (clean.length > 165 ? "…" : ""),
      text: clean.slice(0, 4000),
    });
  }
}

// 1. Homepage
const latestSermon = sermons[0];
const eventsCardsHtml = site.events
  .map(
    (ev) => `
    <a class="event-card" href="${ev.href}">
      <div class="event-card__media">
        <img src="${ev.image}" alt="${esc(ev.imageAlt)}" loading="lazy" />
      </div>
      <div class="event-card__body">
        <div class="event-card__meta-row">
          <span class="event-card__date-badge" data-next-weekday="${ev.weekday}">${esc(ev.recurrence)}</span>
          <span class="event-card__time">${esc(ev.time)}</span>
        </div>
        <h3>${esc(ev.title)}</h3>
        <p class="event-card__location">${esc(ev.location)}</p>
        <span class="event-card__cta">Event details ${ICONS.arrowRight}</span>
      </div>
    </a>`
  )
  .join("");

const homeMain = `
  <div class="sunday-strip">
    <div class="sunday-strip__inner">
      <div class="sunday-strip__facts">
        <span class="sunday-fact">${ICONS.clock}<span><strong>Sunday Worship</strong> &middot; 11:00 AM</span></span>
        <span class="sunday-fact">${ICONS.pin}<span>${esc(site.address.street)}, ${esc(site.address.cityStateZip)}</span></span>
      </div>
      <a class="link-arrow" href="/about/">Get Directions ${ICONS.arrowRight}</a>
    </div>
  </div>

  <section class="home-welcome">
    <div class="container">
      <div class="home-welcome__grid">
        <div class="home-welcome__media">
          <img src="/assets/img/hero-3.jpg" alt="Open Door Community Church Sunday gathering" loading="lazy" />
        </div>
        <div class="home-welcome__body">
          <p class="eyebrow">Welcome Home</p>
          <h2>Our Church</h2>
          <p>LA Open Door is a community of believers comprised of students, working professionals, married couples, and families. Our church is the English Ministry of LA Open Door Church, a first-generation Korean church.</p>
          <div class="home-welcome__links">
            <a class="btn-solid" href="/our-church/">About Our Church</a>
            <a class="link-arrow" href="/our-beliefs/">What We Believe ${ICONS.arrowRight}</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="home-events">
    <div class="container">
      <div class="section-header">
        <div>
          <p class="eyebrow">Gather With Us</p>
          <h2 class="section-heading">Upcoming Events</h2>
        </div>
        <a class="link-arrow" href="/community/">Explore Community ${ICONS.arrowRight}</a>
      </div>
      <div class="events-grid">${eventsCardsHtml}</div>
    </div>
  </section>

  <section class="home-sermon">
    <div class="container">
      <div class="home-sermon__card">
        <div>
          <div class="home-sermon__eyebrow">
            <span class="eyebrow" style="margin:0">Latest Sermon</span>
            <span class="home-sermon__date">&middot; ${esc(latestSermon.dateDisplay)}</span>
          </div>
          <a class="home-sermon__title" href="${latestSermon.path}">${esc(latestSermon.title)}</a>
          <div class="home-sermon__tags">
            <a class="pill-tag pill-tag--accent" href="/sermons/series/${latestSermon.seriesSlug}/">Series: ${esc(latestSermon.series)}</a>
            ${latestSermon.scripture ? `<span class="pill-tag">${esc(latestSermon.scripture)}</span>` : ""}
          </div>
          <div class="home-sermon__actions">
            <a class="btn-solid" href="${latestSermon.path}">${ICONS.play}<span>Listen to Sermon</span></a>
            <a class="btn-outline" href="/sermons/">All Sermons</a>
          </div>
        </div>
        <a class="home-sermon__art" href="${latestSermon.path}">
          <img src="${latestSermon.artwork}" alt="${esc(latestSermon.series)} sermon series" loading="lazy" />
        </a>
      </div>
    </div>
  </section>`;

registerPage({
  url: "/",
  title: "Home",
  type: "Page",
  text: `${site.tagline} ${site.mission} Sundays at 11 AM. LA Open Door is a community of believers comprised of students, working professionals, married couples, and families.`,
  html: renderLayout({ title: "", currentPath: "/", isHome: true, mainHtml: homeMain }),
});

// 2. Section sub-navs
const ABOUT_SUBNAV = [
  { label: "About", href: "/about/" },
  { label: "Our Church", href: "/our-church/" },
  { label: "Our Beliefs", href: "/our-beliefs/" },
  { label: "Our Leaders", href: "/our-leaders/" },
];

const GIVE_SUBNAV = [
  { label: "Give", href: "/give/" },
  { label: "Give - FAQs", href: "/give-faqs/" },
];

// 3. Static Content Pages
const CONTENT_PAGES = [
  {
    url: "/about/",
    title: "About",
    eyebrow: "Plan Your Visit",
    lead: "Join us in Los Angeles every Sunday at 11:00 AM for worship, fellowship, and community.",
    file: "about.html",
    subNav: ABOUT_SUBNAV,
    narrow: false,
  },
  {
    url: "/our-church/",
    title: "Our Church",
    eyebrow: "About · Vision",
    lead: "Our calling and community in Los Angeles.",
    file: "our-church.html",
    subNav: ABOUT_SUBNAV,
    narrow: false,
  },
  {
    url: "/our-beliefs/",
    title: "Our Beliefs",
    eyebrow: "About · Statement of Faith",
    lead: "Our convictions rooted in the Holy Scriptures and summarized in the Westminster Standards.",
    file: "our-beliefs.html",
    subNav: ABOUT_SUBNAV,
    narrow: false,
    beliefsToc: true,
  },
  {
    url: "/community/",
    title: "Community",
    eyebrow: "Life Together",
    lead: "Grow in faith and friendship through neighborhood groups, life-stage fellowship, and ministries.",
    file: "community.html",
    subNav: null,
    narrow: false,
  },
  {
    url: "/connect/",
    title: "Connect",
    eyebrow: "Get in Touch",
    lead: "We would love to hear from you and help you get connected at LA Open Door.",
    file: "connect.html",
    subNav: null,
    narrow: false,
  },
  {
    url: "/give/",
    title: "Give",
    eyebrow: "Generosity & Stewardship",
    lead: "Support the ministry and mission of Open Door Community Church through Subsplash.",
    file: "give.html",
    subNav: GIVE_SUBNAV,
    narrow: true,
  },
  {
    url: "/give-faqs/",
    title: "Give - FAQs",
    eyebrow: "Give · Help",
    lead: "Instructions and answers to common questions about online giving through Subsplash.",
    file: "give-faqs.html",
    subNav: GIVE_SUBNAV,
    narrow: true,
  },
  {
    url: "/ministries/",
    title: "Ministries",
    eyebrow: "Serving All Ages",
    lead: "From nursery and children's ministry to youth, college, prayer, and adult fellowships.",
    file: "ministries.html",
    subNav: null,
    narrow: false,
    bannerBg: "/assets/img/default-header.jpg",
  },
  {
    url: "/prayer/",
    title: "Prayer Meetings",
    eyebrow: "Weekly Gathering",
    lead: "Gathering each Saturday morning to praise God and intercede together.",
    file: "prayer.html",
    subNav: null,
    narrow: false,
  },
  {
    url: "/plan-your-visit/",
    title: "Plan Your Visit",
    eyebrow: "Sundays in Los Angeles",
    lead: "Everything you need to know before visiting LA Open Door.",
    file: "plan-your-visit.html",
    subNav: null,
    narrow: false,
  },
];

for (const pg of CONTENT_PAGES) {
  const fragment = fs.readFileSync(path.join(SRC_DIR, "pages", pg.file), "utf8");
  let mainHtml;

  if (pg.beliefsToc) {
    mainHtml = `
    <div class="page-main">
      <div class="container">
        <div class="beliefs-layout">
          <nav class="beliefs-toc" aria-label="Statement of faith sections" data-scrollspy>
            <p class="beliefs-toc__title">On this page</p>
            <div class="beliefs-toc__list">
              <a href="#holy-scriptures">I. The Holy Scriptures</a>
              <a href="#god">II. God</a>
              <a href="#redemption">III. Redemption</a>
              <a href="#the-church">IV. The Church</a>
              <a href="#westminster">Westminster Confession</a>
            </div>
          </nav>
          <article class="prose beliefs-content">
            ${fragment}
          </article>
        </div>
      </div>
    </div>`;
  } else {
    mainHtml = `
    <div class="page-main">
      <div class="${pg.narrow ? "container--narrow" : "container"}">
        <div class="prose">
          ${fragment}
        </div>
      </div>
    </div>`;
  }

  registerPage({
    url: pg.url,
    title: pg.title,
    type: "Page",
    text: fragment,
    html: renderLayout({
      title: pg.title,
      bannerEyebrow: pg.eyebrow,
      bannerLead: pg.lead,
      currentPath: pg.url,
      subNav: pg.subNav,
      bannerBg: pg.bannerBg || "",
      mainHtml,
    }),
  });
}

// 4. Our Leaders Page (from site.json)
const renderFeaturedPastor = (list) =>
  list
    .map(
      (p) => `
    <article class="leader-featured">
      <img class="leader-featured__photo" src="${p.image}" alt="${esc(p.name)}" width="240" height="240" loading="lazy" />
      <div class="leader-featured__info">
        <span class="eyebrow" style="margin-bottom:4px">Pastor</span>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.role)}</p>
      </div>
    </article>`
    )
    .join("");

const renderElderCards = (list) =>
  list
    .map(
      (p) => `
    <article class="leader-card">
      <div class="leader-card__photo-wrap">
        <img class="leader-card__photo" src="${p.image}" alt="${esc(p.name)}" width="360" height="360" loading="lazy" />
      </div>
      <div class="leader-card__info">
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.role)}</p>
      </div>
    </article>`
    )
    .join("");

const leadersMain = `
  <div class="page-main">
    <div class="container">
      <section class="leader-group">
        <div class="leader-group__head">
          <h2 class="leader-group__title">Pastors</h2>
        </div>
        ${renderFeaturedPastor(site.leaders.pastors)}
      </section>
      <section class="leader-group">
        <div class="leader-group__head">
          <h2 class="leader-group__title">Elders</h2>
        </div>
        <div class="leader-grid">${renderElderCards(site.leaders.elders)}</div>
      </section>
    </div>
  </div>`;

registerPage({
  url: "/our-leaders/",
  title: "Our Leaders",
  type: "Page",
  text: [...site.leaders.pastors, ...site.leaders.elders].map((l) => `${l.name} ${l.role}`).join(" "),
  html: renderLayout({
    title: "Our Leaders",
    bannerEyebrow: "About · Leadership",
    bannerLead: "The pastors and elders shepherding Open Door Community Church.",
    currentPath: "/our-leaders/",
    subNav: ABOUT_SUBNAV,
    mainHtml: leadersMain,
  }),
});

// 5. Event Detail Pages (both clean URL and legacy CPM URL)
for (const ev of site.events) {
  const evMain = `
    <div class="page-main">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <a href="/community/">Community</a>
          <span aria-hidden="true">/</span>
          <span>${esc(ev.title)}</span>
        </nav>
        <div class="event-detail__card">
          <img class="event-detail__image" src="${ev.image}" alt="${esc(ev.imageAlt)}" />
          <div class="event-detail__body">
            <div class="event-detail__meta">
              <span class="pill-tag pill-tag--accent">${esc(ev.recurrence)}</span>
              <span class="pill-tag">${esc(ev.time)}</span>
            </div>
            <h2>${esc(ev.title)}</h2>
            <p class="event-detail__location"><strong>Location:</strong> ${esc(ev.location)}</p>
            <p class="event-detail__desc">${esc(ev.description)}</p>
            <div class="event-detail__actions">
              <a class="btn-solid" href="/about/">Get Directions</a>
              <a class="btn-outline" href="/community/">Explore Community</a>
            </div>
          </div>
        </div>
      </div>
    </div>`;

  const evHtml = renderLayout({
    title: ev.title,
    bannerEyebrow: "Community Event",
    bannerLead: `${ev.recurrence} · ${ev.time}`,
    description: `${ev.title} — ${ev.recurrence}, ${ev.time} at ${ev.location}.`,
    currentPath: ev.href,
    mainHtml: evMain,
  });

  registerPage({
    url: ev.href,
    title: ev.title,
    type: "Event",
    text: `${ev.title} ${ev.recurrence} ${ev.time} ${ev.location} ${ev.description}`,
    html: evHtml,
  });

  if (ev.legacyPath) {
    registerPage({
      url: ev.legacyPath,
      title: ev.title,
      type: "Event",
      text: null,
      inSitemap: false,
      html: evHtml,
    });
  }
}

// 6. Sermons Index & Series Page
const allSeries = [...new Set(sermons.map((s) => s.series))];
const allYears = [...new Set(sermons.map((s) => s.year))].sort((a, b) => b.localeCompare(a));

function renderSermonCards(list) {
  return list
    .map(
      (s) => `
    <a class="sermon-card" href="${s.path}" data-sermon-card data-series="${esc(s.series)}" data-year="${esc(s.year)}" data-title="${esc(s.title)}" data-scripture="${esc(s.scripture)}">
      <div class="sermon-card__top">
        <div class="sermon-card__thumb">
          <img src="${s.artwork}" alt="" width="52" height="36" loading="lazy" />
        </div>
        <span class="sermon-card__date">${esc(s.dateDisplay)}</span>
      </div>
      <h3 class="sermon-card__title">${esc(s.title)}</h3>
      <div class="sermon-card__meta">
        ${s.scripture ? `<span class="pill-tag">${esc(s.scripture)}</span>` : ""}
        <span class="pill-tag pill-tag--accent">${esc(s.series)}</span>
      </div>
      <div class="sermon-card__footer">
        <span>Listen</span>
        ${ICONS.arrowRight}
      </div>
    </a>`
    )
    .join("");
}

const sermonsMain = `
  <div class="page-main">
    <div class="container">
      <section class="sermon-featured" aria-label="Latest sermon">
        <a class="sermon-featured__art" href="${latestSermon.path}">
          <img src="${latestSermon.artwork}" alt="${esc(latestSermon.series)} sermon series" />
        </a>
        <div>
          <p class="eyebrow">Latest Message &middot; ${esc(latestSermon.dateDisplay)}</p>
          <a class="sermon-featured__title" href="${latestSermon.path}">${esc(latestSermon.title)}</a>
          <div class="home-sermon__tags">
            <a class="pill-tag pill-tag--accent" href="/sermons/series/${latestSermon.seriesSlug}/">Series: ${esc(latestSermon.series)}</a>
            ${latestSermon.scripture ? `<span class="pill-tag">${esc(latestSermon.scripture)}</span>` : ""}
          </div>
          <div class="home-sermon__actions">
            <a class="btn-solid" href="${latestSermon.path}">${ICONS.play}<span>Listen Now</span></a>
            <a class="spotify-link" href="${site.spotifyShowUrl}" target="_blank" rel="noopener noreferrer">${ICONS.spotify}<span>Follow on Spotify</span></a>
          </div>
        </div>
      </section>

      <div class="sermons-toolbar">
        <div class="sermons-filters">
          <div class="filter-field">
            <label for="filter-series">Series</label>
            <select id="filter-series">
              <option value="all">All Series</option>
              ${allSeries.map((sr) => `<option value="${esc(sr)}">${esc(sr)}</option>`).join("")}
            </select>
          </div>
          <div class="filter-field">
            <label for="filter-year">Year</label>
            <select id="filter-year">
              <option value="all">All Years</option>
              ${allYears.map((y) => `<option value="${esc(y)}">${esc(y)}</option>`).join("")}
            </select>
          </div>
          <label for="filter-query" class="sr-only">Filter sermons</label>
          <input id="filter-query" type="search" placeholder="Search title or scripture…" />
        </div>
        <div class="sermons-toolbar__right">
          <div class="view-toggle" role="group" aria-label="Archive layout">
            <button type="button" data-view="grid" aria-pressed="true">${ICONS.grid}<span>Grid</span></button>
            <button type="button" data-view="list" aria-pressed="false">${ICONS.list}<span>List</span></button>
          </div>
        </div>
      </div>

      <div class="sermons-meta-bar">
        <p id="sermons-count" class="sermons-count">Showing ${sermons.length} of ${sermons.length} sermons</p>
        <button type="button" id="sermons-reset" class="sermons-reset" hidden>Reset filters</button>
      </div>

      <div class="sermons-grid" data-sermon-grid>
        ${renderSermonCards(sermons)}
      </div>
      <div id="sermons-empty" class="sermons-empty" hidden>
        <p>No sermons match your current filters.</p>
        <button type="button" class="btn-outline" data-reset-sermons>Clear all filters</button>
      </div>
    </div>
  </div>`;

registerPage({
  url: "/sermons/",
  title: "Sermons",
  type: "Page",
  text: `Sermons archive from Open Door Community Church. Series: ${allSeries.join(", ")}. Stream on Spotify.`,
  html: renderLayout({
    title: "Sermons",
    bannerEyebrow: "Teaching Archive",
    bannerLead: "Listen to Sunday messages from Open Door Community Church, or follow along on Spotify.",
    description: "Listen to sermons from Open Door Community Church in Los Angeles, CA.",
    currentPath: "/sermons/",
    mainHtml: sermonsMain,
  }),
});

for (const sr of allSeries) {
  const srSlug = sr.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const srSermons = sermons.filter((s) => s.series === sr);
  const srMain = `
    <div class="page-main">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/sermons/">Sermons</a>
          <span aria-hidden="true">/</span>
          <span>Series: ${esc(sr)}</span>
        </nav>
        <p class="sermons-count" style="margin-bottom:24px">${srSermons.length} sermon${srSermons.length === 1 ? "" : "s"} in the ${esc(sr)} series</p>
        <div class="sermons-grid">${renderSermonCards(srSermons)}</div>
      </div>
    </div>`;
  registerPage({
    url: `/sermons/series/${srSlug}/`,
    title: `Series: ${sr}`,
    type: "Sermon Series",
    text: `Sermon series ${sr}: ${srSermons.map((s) => `${s.title} (${s.scripture})`).join(", ")}`,
    html: renderLayout({
      title: `Series: ${sr}`,
      bannerEyebrow: "Sermon Series",
      bannerTitle: sr,
      bannerLead: `${srSermons.length} messages exploring the book of ${sr}.`,
      currentPath: `/sermons/series/${srSlug}/`,
      mainHtml: srMain,
    }),
  });
}

// 7. Individual Sermon Detail Pages
for (let i = 0; i < sermons.length; i++) {
  const s = sermons[i];
  const newerSermon = i > 0 ? sermons[i - 1] : null;
  const olderSermon = i < sermons.length - 1 ? sermons[i + 1] : null;
  const related = sermons.filter((other) => other.series === s.series && other.slug !== s.slug).slice(0, 3);

  const pagerHtml =
    olderSermon || newerSermon
      ? `<nav class="sermon-pager" aria-label="Adjacent sermons">
          ${
            olderSermon
              ? `<a class="sermon-pager__link" href="${olderSermon.path}">
                  <span class="sermon-pager__dir">&larr; Previous Sermon</span>
                  <span class="sermon-pager__title">${esc(olderSermon.title)}</span>
                </a>`
              : `<div></div>`
          }
          ${
            newerSermon
              ? `<a class="sermon-pager__link sermon-pager__link--next" href="${newerSermon.path}">
                  <span class="sermon-pager__dir">Next Sermon &rarr;</span>
                  <span class="sermon-pager__title">${esc(newerSermon.title)}</span>
                </a>`
              : `<div></div>`
          }
        </nav>`
      : "";

  const sMain = `
    <div class="page-main">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/sermons/">Sermons</a>
          <span aria-hidden="true">/</span>
          <a href="/sermons/series/${s.seriesSlug}/">${esc(s.series)}</a>
          <span aria-hidden="true">/</span>
          <span>${esc(s.title)}</span>
        </nav>

        <div class="sermon-detail__header">
          <p class="sermon-detail__date">${esc(s.dateLong)}</p>
          <h2 class="sermon-detail__title">${esc(s.title)}</h2>
          <div class="sermon-detail__meta">
            <a class="pill-tag pill-tag--accent" href="/sermons/series/${s.seriesSlug}/">Series: ${esc(s.series)}</a>
            ${s.scripture ? `<span class="pill-tag">Scripture: ${esc(s.scripture)}</span>` : ""}
          </div>
        </div>

        ${
          s.spotifyEmbed
            ? `<div class="sermon-player-card">
                <div class="sermon-player">
                  <iframe
                    title="Spotify player — ${esc(s.title)}"
                    src="${s.spotifyEmbed}"
                    height="352"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy">
                  </iframe>
                </div>
                ${
                  s.spotifyUrl
                    ? `<div class="sermon-player-card__bar">
                        <span>Prefer listening in the Spotify app?</span>
                        <a class="spotify-link" href="${s.spotifyUrl}" target="_blank" rel="noopener noreferrer">${ICONS.spotify}<span>Open Episode in Spotify</span></a>
                      </div>`
                    : ""
                }
              </div>`
            : ""
        }

        ${pagerHtml}

        ${
          related.length
            ? `<section class="sermon-related">
                <h2>More in the ${esc(s.series)} Series</h2>
                <div class="sermons-grid">${renderSermonCards(related)}</div>
              </section>`
            : ""
        }
      </div>
    </div>`;

  registerPage({
    url: s.path,
    title: s.title,
    type: `Sermon · ${s.dateDisplay}`,
    text: `${s.title} ${s.dateLong} Series: ${s.series} Scripture: ${s.scripture}`,
    html: renderLayout({
      title: s.title,
      bannerEyebrow: `Sermon · ${s.series}`,
      bannerTitle: "Sermons",
      description: `${s.title} (${s.dateLong}) — ${s.scripture} — Series: ${s.series}.`,
      currentPath: s.path,
      mainHtml: sMain,
    }),
  });
}

// 8. 404 Page
registerPage({
  url: "/404.html",
  title: "Page Not Found",
  type: "Page",
  text: null,
  inSitemap: false,
  html: renderLayout({
    title: "Page Not Found",
    bannerEyebrow: "404",
    bannerTitle: "Page Not Found",
    currentPath: "/404.html",
    mainHtml: `
      <div class="page-main">
        <div class="container--narrow">
          <div class="not-found-box prose">
            <h2>We couldn&rsquo;t find that page.</h2>
            <p>The link may have moved or been mistyped. You can return to our homepage, plan your Sunday visit, or browse our sermon archive.</p>
            <div class="not-found-actions">
              <a class="btn-solid" href="/">Return Home</a>
              <a class="btn-outline" href="/about/">Plan Your Visit</a>
              <a class="btn-outline" href="/sermons/">Browse Sermons</a>
            </div>
          </div>
        </div>
      </div>`,
  }),
});

// 9. Search Index, Sitemap, Robots
fs.writeFileSync(path.join(DIST_DIR, "search-index.json"), JSON.stringify(searchEntries, null, 2), "utf8");

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), sitemapXml, "utf8");

fs.writeFileSync(
  path.join(DIST_DIR, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
  "utf8"
);
fs.writeFileSync(path.join(DIST_DIR, ".nojekyll"), "", "utf8");

console.log(`Built ${sitemapUrls.length} pages (+ legacy aliases & 404), ${searchEntries.length} search entries -> dist/ (base="${BASE || "/"}")`);
