import { rub } from "./prices.js";
import { vnukovo } from "./vnukovo.js";

export const servicePages = {
  paint: "/pokraska-diskov-moskva",
  lathe: "/almaznaya-prochka-diskov",
  repair: "/remont-diskov-moskva",
  custom: "/kastomnyy-dizayn-diskov",
  supporty: "/pokraska-supportov-moskva",
  tyre: "/shinomontazh-moskva",
  body: "/polirovka-kuzova-moskva",
  cleaning: "/himchistka-avtomobilya-moskva",
};

export function bookingLink(path) {
  const entry = Object.entries(servicePages).find(([, page]) => page === path);
  return entry ? "/?service=" + entry[0] + "#contact" : "/#contact";
}

export const combined = "Покраска + проточка";
export const paintTitle = "Порошковая покраска дисков";
export function tyreDetail(tyre, compact = false) {
  if (!tyre || tyre.mode === "none") return "";
  const title = tyre.mode === "car" ? "На машине" : "В сборе";
  const price = tyre.needsEstimate ? "уточнить" : "+" + rub(tyre.price);
  return [title, tyre.frame && "рамный", tyre.lowProfile && (compact ? "НП/RF" : "низкий профиль/RunFlat"), "шиномонтаж " + price].filter(Boolean).join(", ");
}

export const formatQuote = q => [
  q.service === "paint" ? paintTitle : combined,
  q.size, q.count + (q.count === 1 ? " диск" : " диска"), q.color, tyreDetail(q.tyre, true), rub(q.total),
].filter(Boolean).join(" · ");

export function leadData(form, { quote, promo, page } = {}) {
  // Only known paths. Never forward the original query string or arbitrary URL parameters.
  const source = page === vnukovo.path || Object.values(servicePages).includes(page) ? page : (quote ? "Калькулятор" : "Главная");
  const service = quote ? formatQuote(quote) : form.service;
  const details = [service, promo && "Акция «" + promo + "»", source].filter(Boolean);
  return {
    name: form.name.trim(), phone: form.phone,
    service: details.join(" · "),
    comment: form.comment.trim(),
  };
}
