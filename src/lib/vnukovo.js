import { paintQuote, sizes, standardColor } from "./prices.js";

const path = "/pokraska-diskov-otpusk-vnukovo";
export const vnukovo = {
  path,
  canonical: "https://bi-color.ru" + path,
  title: "Покраска дисков на время отпуска и бесплатная стоянка во Внуково | BI Color",
  description: "Улетаете из Внуково? Оставьте машину в BI Color на согласованный срок бесплатно при заказе покраски дисков. Сравните расходы со стоимостью стоянки у аэропорта.",
  image: "https://bi-color.ru/pokraska-6.jpg",
};

export const parkingExample = {
  rate: 1600,
  url: "https://www.vnukovo.ru/uploads/content/Documents/Partneram/gruzovie-perevozki/avtopark-prikaz-o-tarifah-21.12.2026.pdf",
};

export const sampleTrip = { size: "R17", days: "14", rate: String(parkingExample.rate), travel: "" };

const validDays = days => /^[0-9]{1,3}$/.test(days) && Number(days) > 0;
const validCost = cost => /^[0-9]{1,6}$/.test(cost);

export function compareTrip({ size, days, rate, travel }) {
  const quote = paintQuote(size, "paint", 4, standardColor, false, { mode: "car" });
  if (!validDays(days) || !validCost(rate) || (travel !== "" && !validCost(travel))) {
    return { quote, comparison: null };
  }
  const parking = Number(days) * Number(rate);
  const trip = quote.total + Number(travel);
  return { quote, comparison: { parking, trip, difference: trip - parking } };
}

// Keep the comparison private. Only the workshop quote and requested duration belong in the lead.
export function tripBookingHref(size, days) {
  const params = new URLSearchParams({ service: "paint", offer: "vnukovo" });
  if (sizes.includes(size)) params.set("size", size);
  if (validDays(days)) params.set("days", Number(days));
  return "/?" + params + "#contact";
}

export function readTripBooking(params) {
  if (params.get("service") !== "paint" || params.get("offer") !== "vnukovo") return null;
  const size = params.get("size");
  const days = params.get("days");
  return {
    size: sizes.includes(size) ? size : null,
    promo: "Стоянка во Внуково" + (validDays(days) ? " · " + Number(days) + " сут." : ""),
  };
}
