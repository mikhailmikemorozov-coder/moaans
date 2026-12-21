// Keep the choice even if storage is unavailable for this browser session.
let sessionChoice;
export function readChoice() {
  try {
    const saved = sessionChoice ?? window.localStorage.getItem("cookie_ok");
    return saved === "1" ? true : saved === "0" ? false : null;
  } catch {
    return sessionChoice === undefined ? null : sessionChoice === "1";
  }
}

export function chooseAnalytics(allow) {
  sessionChoice = allow ? "1" : "0";
  try { window.localStorage.setItem("cookie_ok", sessionChoice); } catch { /* Session only. */ }
  if (allow) startAnalytics();
}

export function startAnalytics() {
  if (readChoice() !== true || window.ym) return;
  try {
    // Use the same queue for events that arrive before the script has loaded.
    const ym = window.ym = function () { (ym.a ||= []).push(arguments); };
    ym.l = Date.now();
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://mc.yandex.ru/metrika/tag.js?id=109118479";
    document.head.appendChild(script);
    ym(109118479, "init", { ssr:true, webvisor:true, clickmap:true, accurateTrackBounce:true, trackLinks:true });
  } catch { /* Blocking analytics must not block the form. */ }
}
