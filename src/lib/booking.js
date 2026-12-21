import { rub } from "./prices.js";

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
export const formatQuote = q => [
  q.service === "paint" ? paintTitle : combined,
  q.size, q.count + (q.count === 1 ? " диск" : " диска"), q.color, rub(q.total),
].join(" · ");

export function leadData(form, { quote, promo, page } = {}) {
  // Only known paths. Never forward the original query string or arbitrary URL parameters.
  const source = Object.values(servicePages).includes(page) ? page : (quote ? "Калькулятор" : "Главная");
  const service = quote ? formatQuote(quote) : form.service;
  const details = [service, promo && "Акция «" + promo + "»", source].filter(Boolean);
  return {
    name: form.name.trim(), phone: form.phone,
    service: details.join(" · "),
    comment: form.comment.trim(),
  };
}
