import { articleSlug, watchArticle } from "./articleAnalytics.js";

const counter = 109118479;
let sessionChoice;
let previous;
let resumePage;

export function readChoice() {
  const saved = sessionChoice ?? storedChoice();
  return saved === "1" ? true : saved === "0" ? false : null;
}

function storedChoice() {
  try { return window.localStorage.getItem("cookie_ok"); }
  catch { return null; }
}

export function chooseAnalytics(allow) {
  sessionChoice = allow ? "1" : "0";
  try { window.localStorage.setItem("cookie_ok", sessionChoice); } catch { /* Session only. */ }
  if (allow) {
    startAnalytics();
    resumePage?.();
  }
}

export function startAnalytics() {
  if (readChoice() !== true || window.ym) return;
  try {
    const ym = window.ym = function () { (ym.a ||= []).push(arguments); };
    ym.l = Date.now();
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://mc.yandex.ru/metrika/tag.js?id=" + counter;
    document.head.appendChild(script);
    // All views, including the first, are sent by the router.
    ym(counter, "init", { defer:true, ssr:true, webvisor:true, clickmap:true, accurateTrackBounce:true, trackLinks:true });
  } catch { /* Blocking analytics must not block the form. */ }
}

function send(...args) {
  try { window.ym?.(counter, ...args); } catch { /* Analytics is optional. */ }
}

export function trackPage(navigation) {
  let stop;
  function enter() {
    if (!window.ym || readChoice() !== true) return;
    const { pathname, href, hash } = window.location;
    if (previous?.pathname !== pathname) {
      const from = articleSlug(previous?.pathname);
      if (from && navigation === "PUSH" && pathname === "/" && hash === "#prices") {
        send("reachGoal", "blog_calc", { blog_calc: from });
      }
      send("hit", href, { title: document.title, referer: previous?.href ?? document.referrer });
      previous = { pathname, href };
    }
    const slug = articleSlug(pathname);
    const article = slug && document.querySelector("article");
    if (article && !stop) {
      stop = watchArticle(article, () => send("reachGoal", "blog_read", { blog_read: slug }));
    }
  }
  resumePage = enter;
  enter();
  return () => {
    resumePage = undefined;
    stop?.();
  };
}
