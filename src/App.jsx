import { sizes, paintQuote, liquid, rub, colors, standardColor, minimum, fixed, from, singleCaliper, expressPct } from "./lib/prices";
import { servicePages, leadData, combined, paintTitle, tyreDetail } from "./lib/booking";
import { deliverLead, leadErrors, requestFor, reachGoal } from "./lib/lead";
import "./booking.css";
import TyreOptions from "./components/TyreOptions";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { contactLinks } from "./lib/contactLinks";
import { probeStory } from "./lib/probeStory";
import VnukovoBanner from "./components/VnukovoBanner";
import { readTripBooking, vnukovo } from "./lib/vnukovo";
import { bcEnabled, sendLead } from "./lib/bcApi";
import SmartCaptcha from "./components/SmartCaptcha";
import OrderStatusModal from "./components/OrderStatusModal";

/* ─── DATA ─────────────────────────────────────────── */
/* ── SVG illustrations for each service card ── */
const WheelSVG = ({ color, variant = 0 }) => {
  const spokes = variant === 0 ? 5 : variant === 1 ? 6 : variant === 2 ? 8 : 10;
  const angleStep = (Math.PI * 2) / spokes;
  const spokeLines = Array.from({ length: spokes }, (_, i) => {
    const a = i * angleStep - Math.PI / 2;
    return { x1: 50, y1: 50, x2: 50 + Math.cos(a) * 38, y2: 50 + Math.sin(a) * 38 };
  });
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <defs>
        <radialGradient id={`rg${variant}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.05" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#rg${variant})`} />
      {/* Outer ring */}
      <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="5" strokeOpacity="0.6" />
      {/* Middle ring */}
      <circle cx="50" cy="50" r="28" fill="none" stroke={color} strokeWidth="2" strokeOpacity="0.35" />
      {/* Inner hub */}
      <circle cx="50" cy="50" r="8" fill={color} fillOpacity="0.5" />
      <circle cx="50" cy="50" r="4" fill={color} fillOpacity="0.9" />
      {/* Spokes */}
      {spokeLines.map((s, i) => (
        <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
          stroke={color} strokeWidth="3.5" strokeOpacity="0.55" strokeLinecap="round" />
      ))}
      {/* Bolt holes */}
      {spokeLines.map((s, i) => {
        const a = i * angleStep - Math.PI / 2;
        return <circle key={i} cx={50 + Math.cos(a) * 28} cy={50 + Math.sin(a) * 28}
          r="2.5" fill={color} fillOpacity="0.7" />;
      })}
    </svg>
  );
};

const ServiceIllustration = ({ color, variant, icon }) => (
  <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden",
    background: `radial-gradient(ellipse at 60% 50%, ${color}18 0%, #0d0d10 70%)` }}>
    {/* Big wheel */}
    <div style={{ position: "absolute", right: -20, top: -20, width: 180, height: 180, opacity: 0.6 }}>
      <WheelSVG color={color} variant={variant} />
    </div>
    {/* Small wheel bottom-left */}
    <div style={{ position: "absolute", left: -15, bottom: -15, width: 90, height: 90, opacity: 0.25 }}>
      <WheelSVG color={color} variant={(variant + 1) % 4} />
    </div>
    {/* Horizontal lines */}
    {[20, 35, 50, 65, 80].map((y, i) => (
      <div key={i} style={{ position: "absolute", top: `${y}%`, left: 0, right: 0,
        height: 1, background: `${color}`, opacity: 0.06 }} />
    ))}
    {/* Service icon center-left */}
    <div style={{ position: "absolute", left: 20, top: "50%", transform: "translateY(-50%)",
      color: color, filter: "drop-shadow(0 0 16px " + color + "99)" }}>
      {icon}
    </div>
  </div>
);

const SERVICES = [
  {
    id: 1, slug: "paint", emoji: "🎨", title: paintTitle,
    short: "Порошковая покраска любого цвета — матовый или глянцевый финиш.",
    long: "Трёхслойное нанесение: грунт — краска — лак. Каждый слой запекается в печи при высокой температуре, что даёт покрытие прочнее заводского. Устойчиво к сколам, реагентам и мойке высокого давления.",
    price: from(minimum.paint), tag: "Хит", color: "#ff6b00", variant: 0, url: servicePages.paint,
  },
  {
    id: 2, slug: "lathe", emoji: "💎", title: "Алмазная проточка",
    short: "Токарный станок с ЧПУ — восстанавливаем заводской блеск и геометрию.",
    price: from(fixed.lathe), tag: "Популярно", color: "#00d4ff", variant: 1, url: servicePages.lathe,
  },
  {
    id: 3, slug: "repair", emoji: "🔧", title: "Ремонт и восстановление",
    short: "Восстановление технологией Димет, правка, сварка TIG/аргон, устранение трещин, сколов и деформаций.",
    long: "Технология Димет (динамическое металлизирование) позволяет восстановить диск без нагрева — металлический порошок наносится холодным способом, сохраняя структуру сплава. Итог: прочность как у нового диска.",
    price: from(minimum.repair), tag: null, color: "#ff0080", variant: 2, url: servicePages.repair,
  },
  {
    id: 4, slug: "polish", emoji: "✨", title: "Полировка",
    short: "Зеркальная полировка вручную и машинным способом. Защитный лак.",
    price: from(fixed.polish), tag: null, color: "#ffd700", variant: 3,
  },
  {
    id: 5, slug: "anticor", emoji: "🛡️", title: "Антикоррозийная обработка",
    short: "Грунтование и защитное покрытие — результат на годы вперёд.",
    price: from(fixed.anticor), tag: null, color: "#39ff14", variant: 0,
  },
  {
    id: 6, slug: "custom", emoji: "🎯", title: "Кастомный дизайн",
    short: "Двухцветные схемы со спицами в акцентном цвете, контрастный обод, брендирование под ваш стиль.",
    price: from(fixed.custom), tag: "Эксклюзив", color: "#bf00ff", variant: 1, url: servicePages.custom,
  },
  {
    id: 7, slug: "supporty", emoji: "🏎️", title: "Покраска суппортов",
    short: "Порошковая покраска в любой цвет. Нанесём вашу надпись, инициалы или название модели.",
    price: from(singleCaliper), tag: "Любая надпись", color: "#ffda22", variant: 2, url: servicePages.supporty,
  },
  {
    id: 8, slug: "tyre", emoji: "🔩", title: "Шиномонтаж",
    short: "Монтаж, демонтаж, балансировка. Работаем с любыми размерами.",
    price: from(minimum.tyre), tag: null, color: "#00d4ff", variant: 3, url: servicePages.tyre,
  },
  {
    id: 9, slug: "body", emoji: "🪞", title: "Полировка кузова",
    short: "Устраняем царапины, свили и потёртости. Машинная полировка — кузов снова как зеркало.",
    price: "по запросу", tag: "Новое", color: "#ffd700", variant: 0, url: servicePages.body,
  },
  {
    id: 10, slug: "cleaning", emoji: "🧼", title: "Химчистка",
    short: "Профессиональная химчистка салона и кузова. Удаляем пятна, запахи, восстанавливаем пластик.",
    price: "по запросу", tag: "Новое", color: "#00d4ff", variant: 1, url: servicePages.cleaning,
  },
];

const expressTitle = "Срочный заказ за 24 часа (+" + expressPct + "%)";
const PROMOS = [
  {
    icon: "🆓",
    title: "Бесплатная диагностика",
    desc: "Проверим геометрию и состояние ваших дисков совершенно бесплатно.",
    badge: "Бесплатно",
    badgeColor: "#39ff14",
  },
  {
    icon: "⚡",
    title: expressTitle,
    desc: "Возможность срочной покраски и время выдачи подтвердит мастер.",
    badge: "Срочно",
    badgeColor: "#ff0080",
  },
  {
    icon: "🚚",
    title: "Бесплатный вывоз и доставка",
    desc: "Заберём диски сами и привезём обратно — бесплатно в пределах Внуково и близлежащих районов.",
    badge: "Бесплатно",
    badgeColor: "#39ff14",
  },
];

const ADVANTAGES = [
  { icon: "🏆", title: "7 лет на рынке", desc: "Сотни довольных клиентов и тысячи восстановленных дисков." },
  { icon: "⚙️", title: "ЧПУ оборудование", desc: "Токарные станки с числовым управлением — точность до микрона." },
  { icon: "🏆", title: "Гарантия 4 года", desc: "Даём письменную гарантию на порошковое покрытие дисков.", highlight: true },
  { icon: "🔍", title: "Бесплатная диагностика", desc: "Осмотрим диски и оценим объём работ бесплатно, без обязательств." },
  { icon: "⏱️", title: "Сроки не срываем", desc: "Назвали дату — сдали в срок. Без «ещё пару дней»." },
  { icon: "💬", title: "Фото-отчёт", desc: "Присылаем фото процесса и результата в мессенджер." },
  { icon: "🚚", title: "Бесплатный вывоз и доставка", desc: "Заберём диски сами и привезём обратно — бесплатно в пределах Внуково и близлежащих районов." },
];

const REVIEWS = [
  { name: "Павел Ж.", date: "9 мая 2026", text: "Красил литые диски R17. Покрасили на 5+, никаких подтёков и сколов. Параллельно сделали правку двух дисков и балансировку. Сделали даже быстрее, чем обещали. Однозначно рекомендую!", stars: 5, source: "yandex" },
  { name: "Dav Co", date: "9 мая 2026", text: "Отличный сервис! Парни молодцы! Весь комплекс по колёсам в одном месте! Покраска топчик, уже несколько комплектов себе покрасил и знакомых привёл. Ценник гуманный! Молодцы! Продолжайте в том же духе!", stars: 5, source: "yandex" },
  { name: "Mixa Morozov", date: "9 мая 2026", text: "Бомбический сервис, ребята топчик, покрасили диски как будто с завода вышли только что. По ценам всё понятно — сколько договорились, столько и было по итогам.", stars: 5, source: "yandex" },
  { name: "DGS", date: "7 мая 2026", text: "Связались, обговорили нюансы, привёз детали на покраску, всё объяснили, покраску произвели очень качественно. От новых из магазина не отличить. Спасибо большое ещё раз. Рекомендую 👍", stars: 5, source: "avito" },
  { name: "Евгений", date: "2 мая 2026", text: "Красил диски 19 радиуса с алмазной проточкой. Покрасили отлично, без нареканий. В ходе работ была выполнена правка диска и сезонный шиномонтаж. Работа выполнена раньше оговоренного срока. Однозначно рекомендую.", stars: 5, source: "avito" },
  { name: "SapogMl", date: "25 апреля 2026", text: "Выправили и покрасили комплект поеденных коррозией дисков за более чем божеские деньги. Цвет порошка подобрали удачно, покрасили хорошо, диски стали как новые. Мастера дружелюбные и внимательные, впечатление исключительно положительное, в следующий раз поеду сюда же.", stars: 5, source: "avito" },
];

const STATS = [
  { value: "500+", label: "дисков в месяц" },
  { value: "7", label: "лет опыта" },
  { value: "98%", label: "довольных клиентов" },
  { value: "1–2", label: "дня на покраску" },
];

const PROMO_ICONS = [
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="40" height="40"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><polyline points="9 11 11 13 14 9"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="40" height="40"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="40" height="40"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
];

const ADVANTAGE_ICONS = [
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" width="20" height="20"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" width="20" height="20"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="12" y1="15" x2="12" y2="22"/><line x1="2" y1="12" x2="9" y2="12"/><line x1="15" y1="12" x2="22" y2="12"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" width="20" height="20"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
];

const SERVICE_ICONS = [
  /* 1. Покраска дисков — paintbrush */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/><path d="M20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
  /* 2. Алмазная проточка — diamond gem */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48"><path d="M6 3h12l3.3 5-9.3 13-9.3-13z"/><line x1="3" y1="8" x2="21" y2="8"/><path d="M6 3l6 5 6-5"/></svg>,
  /* 3. Ремонт — wrench */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>,
  /* 4. Полировка — rotating arrows */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>,
  /* 5. Антикоррозийная — shield + droplet */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9.5 13c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5c0-1.5-2.5-4.5-2.5-4.5S9.5 11.5 9.5 13z"/></svg>,
  /* 6. Кастомный дизайн — pen/edit */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>,
  /* 7. Покраска суппортов */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48">
    <path d="M10 3.6A9 9 0 1 0 20.4 14" />
    <path d="M10 2.5A10.5 10.5 0 0 1 21.5 14H17a1 1 0 0 1-1-1 5 5 0 0 0-5-5 1 1 0 0 1-1-1Z" />
    <circle cx="11.5" cy="12.5" r="2.5" />
    <path d="m6 10 1-1m-1 6 1 1m4 2h1m3-12 3 3" />
  </svg>,
  /* 8. Шиномонтаж — tire/wheel */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="12" y1="15" x2="12" y2="22"/><line x1="2" y1="12" x2="9" y2="12"/><line x1="15" y1="12" x2="22" y2="12"/></svg>,
  /* 9. Полировка кузова */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48">
    <path d="M13 6H8a2 2 0 0 0-1.8 1.1L4 12l-2 2v4h20v-4l-2-2H4M5 18v2m14-2v2M5 15h2m10 0h2" />
    <path d="M18 2q.5 3.5 4 4-3.5.5-4 4-.5-3.5-4-4 3.5-.5 4-4Z" />
  </svg>,
  /* 10. Химчистка */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="48" height="48">
    <path d="M5 3h10v3l-5 2H6V6H3V5a2 2 0 0 1 2-2ZM6 8v3l-2.5 5v4a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-4L10 11V8m-4 3h4m3-4 1.5 3M18 3l3-1m-3 4 3 1" />
  </svg>,
];

const Logo = () => {
  const spokes = [[20,10],[29.5,16.9],[25.9,28.1],[14.1,28.1],[10.5,16.9]];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <svg viewBox="0 0 40 40" width="36" height="36" style={{ flexShrink: 0 }}>
        {/* Rainbow arc ring — 6 arcs × 60° each = full 360° colored halo
            r=15, strokeWidth=5 → inner edge r=12.5 (under tire), outer edge r=17.5 (visible)
            C=94.25, each arc=15.71, gap=78.54; rotate(-90) starts at 12 o'clock */}
        {["#00d4ff","#ffd700","#7fd400","#ff0080","#bf00ff","#00eaff"].map((color, i) => (
          <circle key={i} cx="20" cy="20" r="15" fill="none"
            stroke={color} strokeWidth="5" strokeLinecap="round"
            strokeDasharray="15.71 78.54"
            strokeDashoffset={-(i * 15.71)}
            transform="rotate(-90 20 20)"/>
        ))}
        {/* Tire — solid black on top, hides inner portion of halo */}
        <circle cx="20" cy="20" r="12.8" fill="#090910"/>
        {/* Rim */}
        <circle cx="20" cy="20" r="9.8" fill="#080810"/>
        {/* Spokes */}
        {spokes.map(([x, y], i) => (
          <line key={i} x1="20" y1="20" x2={x} y2={y} stroke="#8b5cf6" strokeWidth="2.2" strokeLinecap="round"/>
        ))}
        {/* Bolt holes */}
        {spokes.map(([x, y], i) => (
          <circle key={`b${i}`} cx={x} cy={y} r="1.2" fill="#8b5cf6" fillOpacity="0.8"/>
        ))}
        {/* Hub */}
        <circle cx="20" cy="20" r="3" fill="#bf00ff"/>
        <circle cx="20" cy="20" r="1.5" fill="rgba(255,255,255,0.7)"/>
      </svg>
      <div>
        <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 20, fontWeight: 700, letterSpacing: 2.5, lineHeight: 1, color: "#fff", whiteSpace: "nowrap" }}>
          BI <span className="grad-text">COLOR</span>
        </div>
        <div style={{ fontSize: 9, color: "rgba(255,255,255,.35)", letterSpacing: 2.5, textTransform: "uppercase", whiteSpace: "nowrap", marginTop: 2 }}>BEAUTIFUL IRON</div>
      </div>
    </div>
  );
};

// Mail remains an additional notification, never proof of delivery.
const sendMailCopy = data => fetch("https://script.google.com/macros/s/AKfycbzHSP19AM38PtjnEELHNG1qsRwFyMENA6gb0vW-D5k0jZmgA4lKpNRlUpvkHHNOv36I1A/exec", {
      method: "POST",
      mode: "no-cors", keepalive: true,
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(data),
    });

const getMoscowIsOpen = () => {
  const now = new Date();
  const moscow = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Moscow' }));
  const h = moscow.getHours();
  return h >= 10 && h < 19;
};

/* ─── COMPONENT ─────────────────────────────────────── */
export default function App() {
  const navigate = useNavigate();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeService, setActiveService] = useState(null);
  const [params] = useSearchParams();
  const initialService = SERVICES.find(s => s.slug === params.get("service"));
  const [trip] = useState(() => readTripBooking(params));
  const sourcePage = trip ? vnukovo.path : initialService?.url;
  const [promotion, setPromotion] = useState(trip?.promo ?? "");
  const [withQuote, setWithQuote] = useState(Boolean(trip?.size));
  const sendingRef = useRef(false);
  const attempt = useRef(null);
  const [formData, setFormData] = useState(() => ({
    name: "", phone: "", comment: "",
    service: initialService?.title ?? "",
  }));
  const [receipt, setReceipt] = useState("");
  const [sending, setSending] = useState(false);
  const [sendFailed, setSendFailed] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [leadCaptcha, setLeadCaptcha] = useState("");
  const leadCaptchaRef = useRef(null);
  const [statusOpen, setStatusOpen] = useState(false);
  const [calcSize, setCalcSize] = useState(trip?.size ?? "R17");
  const [openFaq, setOpenFaq] = useState(null);
  const [shopOpen] = useState(getMoscowIsOpen);
  const [calcService, setCalcService] = useState(
    initialService?.slug === "lathe" && params.get("quote") === "combined" ? "paintLathe" : "paint"
  );
  const [calcCount, setCalcCount] = useState(4);
  const [calcColor, setCalcColor] = useState(
    !trip && initialService?.slug === "paint" && params.get("example") === "nissan" ? "Алюмохром" : standardColor
  );
  const [tyres, setTyres] = useState({ mode: trip ? "car" : "none", frame: false, lowProfile: false });
  const quote = paintQuote(calcSize, calcService, calcCount, calcColor, promotion === expressTitle && !receipt, tyres);
  const selectedService = withQuote ? (calcService === "paint" ? paintTitle : combined) : formData.service;
  const tripActive = promotion === trip?.promo && selectedService === paintTitle && (!withQuote || tyres.mode === "car");
  const activePromo = promotion === trip?.promo && !tripActive ? "" : promotion;
  const canSend = Boolean(bcEnabled && formData.name.trim() && formData.phone.replace(/\D/g, "").length === 11 && !sending);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handlePhoneChange = (e) => {
    let digits = e.target.value.replace(/\D/g, '');
    if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
    digits = digits.slice(0, 10);
    let formatted = '+7';
    if (digits.length > 0) formatted += ' ' + digits.slice(0, 3);
    if (digits.length > 3) formatted += ' ' + digits.slice(3, 6);
    if (digits.length > 6) formatted += ' ' + digits.slice(6, 8);
    if (digits.length > 8) formatted += ' ' + digits.slice(8, 10);
    setFormData({ ...formData, phone: formatted });
  };

  const handleSubmit = async () => {
    if (!canSend || sendingRef.current || receipt) return;
    sendingRef.current = true;
    setSending(true);
    setSendFailed("");
    try {
      const data = leadData(formData, { quote: withQuote ? quote : null, promo: activePromo, page: sourcePage });
      attempt.current = requestFor(data, attempt.current);
      const result = await deliverLead({
        data, requestId: attempt.current.id,
        website: honeypot, captcha: leadCaptcha,
        send: sendLead,
        copy: sendMailCopy,
        onConfirmed: () => reachGoal("lead_sent"),
      });
      if (result.ok) {
        setReceipt(result.receipt);
        setFormData({ name: "", phone: "", service: "", comment: "" });
        attempt.current = null;
      } else {
        setSendFailed(result.error || "server");
      }
    } catch {
      setSendFailed("network");
    } finally {
      setSending(false);
      sendingRef.current = false;
      leadCaptchaRef.current?.reset();
    }
  };

  const startNewLead = () => {
    if (!receipt) return;
    attempt.current = null;
    setReceipt("");
    setSendFailed("");
    setPromotion("");
    setWithQuote(false);
    setFormData({ name: "", phone: "", comment: "", service: "" });
  };

  const scrollTo = (id) => {
    setMobileMenu(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      const nearby = Math.abs(target.getBoundingClientRect().top) < window.innerHeight * 2;
      const smooth = nearby && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: smooth ? "smooth" : "instant" });
    });
  };

  return (
    <div style={{ fontFamily: "'Nunito', sans-serif", background: "#08090c", color: "#fff", overflowX: "hidden" }}>
      <Helmet>
        <title>Покраска, реставрация и ремонт дисков в Москве — BI Color | Внуково</title>
        <meta name="description" content="Порошковая покраска, реставрация, алмазная проточка и ремонт литых дисков в Москве. Гарантия на порошковое покрытие 4 года. Сервис Би Колор (BI Color) — пос. Внуково, ежедневно 10:00–19:00." />
        <meta name="keywords" content="покраска дисков москва, реставрация дисков москва, би колор, Би Колор, BI Color, ремонт дисков москва, алмазная проточка, порошковая покраска дисков, реставрация дисков внуково" />
        <link rel="canonical" href="https://bi-color.ru/" />
        <meta property="og:title" content="BI Color — покраска и ремонт дисков в Москве" />
        <meta property="og:description" content="Порошковая покраска, алмазная проточка, ремонт литых дисков. Гарантия на порошковое покрытие 4 года. Москва, Внуково." />
        <meta property="og:image" content="https://bi-color.ru/og-image.png" />
        <meta property="og:url" content="https://bi-color.ru/" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AutoRepair",
          "name": "BI Color",
          "alternateName": ["Би Колор", "Beautiful Iron Color"],
          "url": "https://bi-color.ru",
          "logo": "https://bi-color.ru/favicon-192.png",
          "image": "https://bi-color.ru/og-image.png",
          "description": "Порошковая покраска, алмазная проточка и ремонт литых дисков в Москве. Гарантия на порошковое покрытие 4 года.",
          "telephone": "+79251101052",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Центральная ул., 18с2",
            "addressLocality": "Москва",
            "addressRegion": "Новомосковский административный округ, пос. Внуково",
            "postalCode": "143350",
            "addressCountry": "RU"
          },
          "openingHoursSpecification": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
            "opens": "10:00",
            "closes": "19:00"
          },
          "priceRange": "₽₽",
          "sameAs": [
            "https://vk.ru/club41751380",
            "https://yandex.ru/maps/org/beautiful_iron/229939060915/",
            "https://2gis.ru/moscow/firm/70000001091871156"
          ],
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Услуги по восстановлению дисков",
            "itemListElement": [
              { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Порошковая покраска дисков" }, "price": minimum.paint, "priceCurrency": "RUB" },
              { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Алмазная проточка дисков" }, "price": fixed.lathe, "priceCurrency": "RUB" },
              { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Ремонт литых дисков" }, "price": minimum.repair, "priceCurrency": "RUB" },
              { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Покраска суппортов", "description": "Любой цвет и надпись на заказ", "url": "https://bi-color.ru/pokraska-supportov-moskva" }, "price": singleCaliper, "priceCurrency": "RUB" }
            ]
          }
        })}</script>
      </Helmet>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;600;700;900&family=Rajdhani:wght@500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --orange: #ff6b00;
          --pink: #ff0080;
          --blue: #00d4ff;
          --green: #39ff14;
          --grad: linear-gradient(135deg, #ff6b00 0%, #ff0080 100%);
          --grad2: linear-gradient(135deg, #00d4ff 0%, #bf00ff 100%);
          --surface: rgba(255,255,255,0.04);
          --border: rgba(255,255,255,0.08);
        }

        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: var(--grad); border-radius: 2px; }

        a { color: inherit; text-decoration: none; }

        .grad-text {
          background: var(--grad);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          padding: 14px 32px; border: none; border-radius: 50px;
          font-family: 'Rajdhani', sans-serif; font-size: 16px; font-weight: 700;
          letter-spacing: 1.5px; text-transform: uppercase; cursor: pointer;
          transition: all .25s ease;
        }
        .btn-grad { background: var(--grad); color: #fff; box-shadow: 0 6px 28px rgba(255,107,0,.35); }
        .btn-grad:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(255,107,0,.5); }
        .btn-outline { background: transparent; color: #fff; border: 1.5px solid rgba(255,107,0,.5); }
        .btn-outline:hover { background: rgba(255,107,0,.1); border-color: var(--orange); }
        .btn-sm { padding: 10px 24px; font-size: 14px; }

        .nav-item {
          font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 700;
          letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,.65);
          cursor: pointer; transition: color .2s; padding: 4px 0;
          border-bottom: 2px solid transparent;
        }
        .nav-item:hover { color: #fff; }
        .nav-item.active { color: var(--orange); border-color: var(--orange); }

        .card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 20px; overflow: hidden; transition: all .3s ease;
        }
        .card:hover { border-color: rgba(255,107,0,.3); box-shadow: 0 12px 48px rgba(255,107,0,.1); transform: translateY(-4px); }

        .tag {
          display: inline-block; padding: 3px 12px;
          border-radius: 50px; font-size: 11px; font-weight: 700;
          letter-spacing: 1px; text-transform: uppercase;
        }

        .section-kicker {
          font-family: 'Rajdhani', sans-serif; font-size: 13px; font-weight: 600;
          letter-spacing: 3px; text-transform: uppercase; color: var(--orange);
          margin-bottom: 12px;
        }
        .section-title {
          font-family: 'Rajdhani', sans-serif; font-weight: 700;
          font-size: clamp(32px, 5vw, 56px); line-height: 1.05; letter-spacing: 1px;
          margin-bottom: 20px;
        }

        .home-intro { max-width: 700px; }
        .home-intro h1 { font: 800 clamp(56px,5.8vw,80px)/1.04 var(--sans); letter-spacing: -.045em; margin: 0 0 22px; text-wrap: balance; }
        .home-intro .home-sub { font: 18px/1.53 var(--sans); color: #d2d3d6; max-width: 490px; }
        .hero-btns { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 30px; }
        .hero-btns .btn { font: 690 16px/1.35 var(--sans); min-height: 50px; text-transform: none; letter-spacing: 0; padding: 14px 24px; }
        .home-stats { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 20px; margin-top: 40px; max-width: 690px; }
        .home-stats > div { padding-left: 16px; border-left: 2px solid #ff6b0066; }
        .home-stats strong { display: block; font: 780 30px/1.2 var(--sans); }
        .home-stats span { color: #b7b5bc; font-size: 13px; }
        .home-story {
          display: flex; gap: 18px; align-items: center; padding: 12px;
          margin-top: 36px; border: 1px solid #ffffff26; border-radius: 18px;
          background: #0b0c10e6; font-family: var(--sans); max-width: 580px;
        }
        .home-story:hover, .home-story:focus-visible { border-color: #ff9b48; }
        .home-story img { display: block; width: 32%; height: auto; aspect-ratio: 1; object-fit: cover; border-radius: 10px; }
        .home-story span { color: #ff9b48; display: block; font-size: 13px; line-height: 1.4; font-weight: 650; }
        .home-story strong { display: block; font-size: clamp(16px, 2.2vw, 22px); line-height: 1.18; margin: 6px 0 10px; letter-spacing: -.02em; text-wrap: balance; }
        .home-story time { white-space: nowrap; }
        @media (min-width: 1150px) {
          .home-intro, .home-stats { max-width: min(690px,62%); }
          .home-story {
            position: absolute; right: 0; top: 48%; transform: translateY(-50%);
            width: 35%; max-width: 400px; display: block; margin: 0; padding: 0; overflow: hidden;
          }
          .home-story img { width: 100%; aspect-ratio: 1.24; border-radius: 0; }
          .home-story > div { padding: 20px 24px 22px; }
          .home-story strong { font-size: clamp(22px, 1.8vw, 26px); }
        }
        @media (max-width: 600px) {
          .hero-section h1.fade-up { font-size: min(10.3vw, 54px) !important; margin-bottom: 14px; }
          .home-intro .home-sub { font-size: 16px; }
          .hero-btns { margin-top: 20px; gap: 10px; }
          .hero-btns .btn { padding: 13px 10px; }
          .hero-section .home-story { margin-top: 22px; }
          .home-stats { margin-top: 26px; gap: 16px; }
          .home-stats strong { font-size: 25px; }
          .home-story { gap: 12px; }
          .home-story span { font-size: 12px; }
        }
        .hero-bg {
          position: absolute; inset: 0; overflow: hidden;
        }
        .orb {
          position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none;
        }
        @keyframes pulse { 0%,100% { opacity: .4; transform: scale(1); } 50% { opacity: .7; transform: scale(1.08); } }

        .grid-3 { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; }
        .grid-4 { display: grid; grid-template-columns: repeat(4,1fr); gap: 20px; }
        .grid-2 { display: grid; grid-template-columns: repeat(2,1fr); gap: 20px; }

        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .fade-up { animation: fadeUp .7s ease both; }
        .d1 { animation-delay: .1s; }
        .d2 { animation-delay: .25s; }
        .d3 { animation-delay: .4s; }
        .d4 { animation-delay: .55s; }

        .input-field {
          width: 100%; padding: 14px 20px; border-radius: 12px;
          background: rgba(255,255,255,.06); border: 1.5px solid rgba(255,255,255,.1);
          color: #fff; font-family: 'Nunito', sans-serif; font-size: 15px;
          outline: none; transition: border .2s;
        }
        .input-field:focus { border-color: var(--orange); }
        .input-field::placeholder { color: rgba(255,255,255,.3); }

        select.input-field option { background: #1a1a2e; }

        .star { color: #ffd700; font-size: 14px; }

        @media (max-width:1100px) {
          .promos-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width:600px) {
          .promos-grid { grid-template-columns: 1fr !important; }
        }
        .calc-grid { grid-template-columns: 1fr !important; }
        @media (min-width:900px) {
          .calc-grid { grid-template-columns: minmax(0,1fr) 385px !important; }
        }
        @media (max-width:900px) {
          .grid-3, .grid-4 { grid-template-columns: repeat(2,1fr); }
        }

        /* ── Hamburger ── */
        .hamburger { display: none; flex-direction: column; justify-content: center; gap: 5px; cursor: pointer; padding: 6px; background: none; border: none; }
        .hamburger span { display: block; width: 22px; height: 2px; background: #fff; border-radius: 2px; transition: all .3s ease; }

        /* ── Mobile menu ── */
        .mobile-menu {
          position: fixed; inset: 0; z-index: 400;
          background: rgba(8,9,12,.98); backdrop-filter: blur(24px);
          display: flex; flex-direction: column;
          animation: slideInRight .3s cubic-bezier(.4,0,.2,1);
        }
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }

        @media (max-width:1220px) {
          .nav-desktop { display: none !important; }
          .hamburger { display: flex !important; }
        }
        @media (max-width:768px) {
          .nav-phone { display: none !important; }
          .nav-cta-btn { display: none !important; }
          .about-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
          .section-pad { padding: 60px 20px !important; }
          .section-pad-center { padding: 60px 20px !important; max-width: 100% !important; }
          .nav-bar { padding: 0 20px !important; }
          .footer-inner { padding: 40px 20px !important; }
          .ticker-wrap { display: none; }
        }
        @media (max-width:600px) {
          .grid-3, .grid-4, .grid-2 { grid-template-columns: 1fr; }
          .hero-btns { flex-direction: column; }
          .stats-row { grid-template-columns: repeat(2,1fr) !important; }
          .timeline-line { display: none; }
          .about-stats-grid { grid-template-columns: 1fr 1fr !important; gap: 12px !important; }
        }

        .ticker-wrap {
          overflow: hidden; border-top: 1px solid rgba(255,107,0,.2); border-bottom: 1px solid rgba(255,107,0,.2);
          background: rgba(255,107,0,.05); padding: 12px 0;
        }
        .ticker {
          display: flex; gap: 80px; white-space: nowrap;
          animation: ticker 18s linear infinite;
        }
        @keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .ticker:hover { animation-play-state: paused; }
        .ticker-item {
          font-family: 'Rajdhani', sans-serif; font-size: 15px; font-weight: 600;
          letter-spacing: 1.5px; text-transform: uppercase; color: rgba(255,255,255,.5);
          display: flex; align-items: center; gap: 12px; flex-shrink: 0;
          cursor: pointer; transition: color .2s;
        }
        .ticker-item:hover { color: #fff; }
        .ticker-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--orange); flex-shrink: 0; }

        .modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,.8); backdrop-filter: blur(12px);
          z-index: 999; display: flex; align-items: center; justify-content: center; padding: 20px;
        }
        .modal {
          background: #0f1015; border: 1px solid rgba(255,107,0,.25);
          border-radius: 24px; padding: 40px; max-width: 480px; width: 100%; position: relative;
        }

        .service-icon-wrap {
          width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center;
          font-size: 26px; flex-shrink: 0; margin-bottom: 16px;
        }

        .progress-bar { height: 3px; background: var(--border); border-radius: 2px; overflow: hidden; margin-top: 8px; }
        .progress-fill { height: 100%; background: var(--grad); border-radius: 2px; }

        .review-card {
          background: rgba(255,255,255,.035); border: 1px solid var(--border);
          border-radius: 20px; padding: 28px; transition: border-color .3s;
        }
        .review-card:hover { border-color: rgba(255,107,0,.25); }

        .floating-cta {
          position: fixed; bottom: 28px; right: 28px; z-index: 500;
          animation: fadeUp .5s ease .8s both;
        }

        .top-info-bar { display: flex; }
        .info-bar-address { display: flex; align-items: center; }
        .info-bar-hours { display: flex; align-items: center; }
        @media (max-width: 768px) {
          .top-info-bar { justify-content: flex-end; padding: 0 20px !important; }
          .info-bar-address { display: none !important; }
          .info-bar-hours { display: none !important; }
          .hero-section { padding: 130px 20px 48px !important; }
        }
      `}</style>

      {/* ── MOBILE MENU ── */}
      {mobileMenu && (
        <div className="mobile-menu">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", height: 70, borderBottom: "1px solid rgba(255,255,255,.06)", flexShrink: 0 }}>
            <Logo />
            <button onClick={() => setMobileMenu(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,.6)", cursor: "pointer", padding: 8 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="24" height="24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 32px", gap: 8 }}>
            {[["Услуги", "services"], ["Акции", "promos"], ["Цены", "prices"], ["О нас", "about"], ["Отзывы", "reviews"], ["FAQ", "faq"], ["Контакты", "contact"]].map(([label, id]) => (
              <div key={id} onClick={() => id === "prices" ? navigate("/tseny") : scrollTo(id)} style={{ fontFamily: "'Nunito', sans-serif", fontSize: 32, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,.7)", cursor: "pointer", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,.05)", transition: "color .2s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#ff6b00"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,.7)"}>
                {label}
              </div>
            ))}
            <Link to="/blog" onClick={() => setMobileMenu(false)} style={{ fontFamily: "'Nunito', sans-serif", fontSize: 32, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,.7)", cursor: "pointer", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,.05)", display: "block" }}
              onMouseEnter={e => e.currentTarget.style.color = "#ff6b00"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,.7)"}>
              Блог
            </Link>
          </div>
          <div style={{ padding: "24px 32px 48px", borderTop: "1px solid rgba(255,255,255,.06)", display: "flex", flexDirection: "column", gap: 16 }}>
            <a href="tel:+79251101052" style={{ fontFamily: "'Rajdhani'", fontSize: 20, fontWeight: 700, color: "rgba(255,255,255,.45)", letterSpacing: 1 }}>+7 (925) 110-10-52</a>
            <button className="btn btn-grad" onClick={() => scrollTo("contact")} style={{ justifyContent: "center" }}>Записаться</button>
            {bcEnabled && (
              <button className="btn btn-outline" onClick={() => { setMobileMenu(false); setStatusOpen(true); }} style={{ justifyContent: "center" }}>Статус заказа</button>
            )}
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 200 }}>

        {/* Top info bar */}
        <div className="top-info-bar" style={{
          height: 36, padding: "0 40px",
          background: "rgba(6,7,10,.98)", backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,.05)",
          alignItems: "center", justifyContent: "space-between",
        }}>
          <a className="info-bar-address" href="https://yandex.ru/maps/org/beautiful_iron/229939060915/" target="_blank" rel="noopener noreferrer"
            style={{ alignItems: "center", gap: 6, textDecoration: "none", color: "rgba(255,255,255,.4)", fontSize: 12, fontFamily: "'Rajdhani', sans-serif", letterSpacing: 0.5 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="11" height="11"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            Внуково, Центральная ул., 18с2
          </a>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div className="info-bar-hours" style={{ alignItems: "center", gap: 5, fontSize: 12, color: "rgba(255,255,255,.35)", fontFamily: "'Rajdhani', sans-serif", letterSpacing: 0.5 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" width="11" height="11"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              10:00 – 19:00, ежедневно
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: shopOpen ? "#39ff14" : "#ff5555", flexShrink: 0, ...(shopOpen ? { boxShadow: "0 0 5px #39ff14" } : {}) }} />
              <span style={{ fontSize: 12, fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, letterSpacing: 0.5, color: shopOpen ? "#39ff14" : "#ff8080" }}>
                {shopOpen ? "Открыто" : "Закрыто — открываемся в 10:00"}
              </span>
            </div>
          </div>
        </div>

        {/* Navbar */}
        <nav className="nav-bar" style={{
          padding: "0 40px", height: 70,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: scrolled ? "rgba(8,9,12,.95)" : "rgba(8,9,12,.8)",
          backdropFilter: "blur(24px)",
          borderBottom: scrolled ? "1px solid rgba(255,107,0,.12)" : "none",
          transition: "all .4s ease",
        }}>
        <div style={{ cursor: "pointer" }} onClick={() => scrollTo("hero")}>
          <Logo />
        </div>

        <div className="nav-desktop" style={{ display: "flex", gap: 36, alignItems: "center" }}>
          {[["Услуги", "services"], ["Акции", "promos"], ["Цены", "prices"], ["О нас", "about"], ["Отзывы", "reviews"], ["FAQ", "faq"], ["Контакты", "contact"]].map(([label, id]) => (
            <span key={id} className="nav-item" onClick={() => id === "prices" ? navigate("/tseny") : scrollTo(id)}>{label}</span>
          ))}
          <Link to="/blog" className="nav-item" style={{ textDecoration: "none" }}>Блог</Link>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <a className="nav-phone" href="tel:+79251101052" style={{ fontFamily: "'Rajdhani'", fontSize: 17, fontWeight: 700, color: "rgba(255,255,255,.8)", letterSpacing: 0.5 }}>
            +7 (925) 110-10-52
          </a>
          <button className="btn btn-grad btn-sm nav-cta-btn" onClick={() => scrollTo("contact")}>Записаться</button>
          <button className="hamburger" onClick={() => setMobileMenu(true)} aria-label="Меню">
            <span /><span /><span />
          </button>
        </div>
        </nav>

      </div>{/* end fixed header wrapper */}

      {/* ── HERO ── */}
      <section id="hero" className="hero-section" style={{ minHeight: "100vh", display: "flex", alignItems: "center", position: "relative", padding: "136px 40px 60px" }}>
        <div className="hero-bg">
          {/* Background SVG wheel pattern */}
          <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
            {/* Giant faded wheel right side */}
            <div style={{ position: "absolute", right: "-8%", top: "50%", transform: "translateY(-50%)", width: "55vh", height: "55vh", opacity: 0.12 }}>
              <WheelSVG color="#ff6b00" variant={1} />
            </div>
            <div style={{ position: "absolute", right: "20%", bottom: "-10%", width: "25vh", height: "25vh", opacity: 0.07 }}>
              <WheelSVG color="#ff0080" variant={2} />
            </div>
          </div>
          {/* Gradient overlay left-to-right so text stays readable */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(90deg, #08090c 40%, rgba(8,9,12,0.55) 70%, rgba(8,9,12,0.2) 100%)",
          }} />
          <div className="orb" style={{ width: 600, height: 600, top: "-10%", right: "-5%", background: "rgba(255,107,0,.18)", animation: "pulse 6s ease-in-out infinite" }} />
          <div className="orb" style={{ width: 400, height: 400, bottom: "-5%", left: "-5%", background: "rgba(255,0,128,.12)", animation: "pulse 8s ease-in-out infinite 2s" }} />
          {/* Grid overlay */}
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,107,0,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,107,0,.04) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>

        <div style={{ maxWidth: 1200, width: "100%", margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div className="home-intro">
            <p className="section-kicker fade-up d1">Москва · Внуково</p>
            <h1 className="fade-up d2">Покраска и ремонт <span className="grad-text">дисков</span></h1>
            <p className="home-sub fade-up d3">
              Порошковая покраска {from(minimum.paint)} за диск R13–R16. Комплект обычно готов за 1–2 рабочих дня.
            </p>
            <div className="hero-btns fade-up d4">
              <button className="btn btn-grad" onClick={() => scrollTo("prices")}>Рассчитать стоимость</button>
              <Link className="btn btn-outline" to={servicePages.repair}>Показать повреждение</Link>
            </div>
            {bcEnabled && (
              <div className="fade-up d4" style={{ marginTop: 16, marginBottom: 16 }}>
                <span onClick={() => setStatusOpen(true)} role="button" tabIndex={0}
                  onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStatusOpen(true); } }}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 15, fontWeight: 700, color: "var(--blue)", borderBottom: "1px dashed rgba(0,212,255,.5)", paddingBottom: 2 }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  Узнать статус заказа
                </span>
              </div>
            )}


          </div>
          <Link to={probeStory.path} className="home-story">
            <img src={probeStory.teaser} width="744" height="600" alt={probeStory.alt} />
            <div>
              <span>Из мастерской · <time dateTime={probeStory.date}>{probeStory.dateLabel}</time></span>
              <strong>{probeStory.headline}</strong>
              <span>Рассмотреть фото →</span>
            </div>
          </Link>
          <div className="stats-row home-stats">
            {STATS.map(s => <div key={s.label}>
              <strong className="grad-text">{s.value}</strong>
              <span>{s.label}</span>
            </div>)}
          </div>
        </div>
      </section>

      {/* ── TICKER ── */}
      <div className="ticker-wrap">
        <div className="ticker">
          {[...Array(2)].map((_, rep) =>
            SERVICES.map((s) => (
              <span key={`${rep}-${s.id}`} className="ticker-item" onClick={() => s.url ? navigate(s.url) : setActiveService(s)}>
                <span className="ticker-dot" style={{ background: s.color }} /> {s.title}
              </span>
            ))
          )}
        </div>
      </div>

      {/* ── PROMOS ── */}
      <section id="promos" className="section-pad" style={{ padding: "80px 40px", maxWidth: 1200, margin: "0 auto" }}>
        <p className="section-kicker">Актуальные предложения</p>
        <h2 className="section-title">Акции и <span className="grad-text">спецпредложения</span></h2>
        <VnukovoBanner />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }} className="promos-grid">
          {PROMOS.map((p, i) => (
            <div key={i} style={{
              background: "linear-gradient(135deg, rgba(255,107,0,.08) 0%, rgba(255,0,128,.06) 100%)",
              border: "1px solid rgba(255,107,0,.2)", borderRadius: 20, padding: "32px 28px",
              display: "flex", flexDirection: "column", gap: 16, position: "relative", overflow: "hidden"
            }}>
              <div style={{ position: "absolute", top: 20, right: 20 }}>
                <span className="tag" style={{ background: p.badgeColor + "22", color: p.badgeColor, border: `1px solid ${p.badgeColor}44` }}>{p.badge}</span>
              </div>
              <div style={{ color: p.badgeColor, marginBottom: 4 }}>{PROMO_ICONS[i]}</div>
              <div style={{ fontFamily: "'Rajdhani'", fontSize: 22, fontWeight: 700 }}>{p.title}</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,.55)", lineHeight: 1.65 }}>{p.desc}</div>
              <button className="btn btn-outline btn-sm" disabled={sending} onClick={() => { startNewLead(); setPromotion(p.title); scrollTo("contact"); }} style={{ alignSelf: "flex-start", marginTop: "auto" }}>
                Воспользоваться
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services" className="section-pad" style={{ padding: "80px 40px", background: "rgba(255,255,255,.015)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <p className="section-kicker">Что мы делаем</p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20, marginBottom: 40 }}>
            <h2 className="section-title" style={{ marginBottom: 0 }}>Наши <span className="grad-text">услуги</span></h2>
            <Link to="/tseny" style={{ fontFamily: "'Rajdhani'", fontSize: 15, fontWeight: 600, letterSpacing: 1, color: "var(--orange)", textDecoration: "none" }}>Все цены →</Link>
          </div>

          <div className="grid-4">
            {SERVICES.map((s) => (
              <div key={s.id} className="card" style={{ cursor: "pointer", padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}
                onClick={() => s.url ? navigate(s.url) : setActiveService(s)}>
                {/* Illustration */}
                <div style={{ position: "relative", height: 160, overflow: "hidden" }}>
                  <ServiceIllustration color={s.color} variant={s.variant} icon={SERVICE_ICONS[s.id - 1]} />
                  {s.tag && (
                    <div style={{ position: "absolute", top: 10, right: 10 }}>
                      <span className="tag" style={{ background: "rgba(255,107,0,.9)", color: "#fff", fontSize: 10, padding: "3px 10px" }}>{s.tag}</span>
                    </div>
                  )}
                </div>
                {/* Text */}
                <div style={{ padding: "18px 20px 22px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <h3 style={{ fontFamily: "'Rajdhani'", fontSize: 18, fontWeight: 700, letterSpacing: .4, marginBottom: 8 }}>
                    {s.url ? <Link to={s.url} onClick={e => e.stopPropagation()} style={{ color: "inherit", textDecoration: "none" }}>{s.title}</Link> : s.title}
                  </h3>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,.48)", lineHeight: 1.6, marginBottom: 14, flex: 1 }}>{s.short}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                    <div style={{ fontFamily: "'Rajdhani'", fontSize: 21, fontWeight: 700, color: s.color }}>{s.price}
                      {s.price !== "по запросу" && <small style={{ display: "block", font: "13px/1.3 var(--sans)", color: "#b5b3b8" }}>
                        {s.slug === "supporty" ? "за суппорт" : s.slug === "tyre" ? "за колесо" : "за диск"}
                      </small>}
                    </div>
                    {s.url && <span style={{ fontFamily: "'Rajdhani'", fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,.35)", letterSpacing: 0.5 }}>Подробнее →</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service detail modal */}
      {activeService && (
        <div className="modal-overlay" onClick={() => setActiveService(null)}>
          <div className="modal" style={{ padding: 0, overflow: "hidden", maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            {/* Illustration header */}
            <div style={{ position: "relative", height: 200, overflow: "hidden" }}>
              {activeService && <ServiceIllustration color={activeService.color} variant={activeService.variant} icon={SERVICE_ICONS[activeService.id - 1]} />}
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, #0f1015 0%, transparent 60%)` }} />
              <button onClick={() => setActiveService(null)} style={{ position: "absolute", top: 16, right: 16, background: "rgba(0,0,0,.6)", backdropFilter: "blur(8px)", border: "none", color: "#fff", width: 36, height: 36, borderRadius: "50%", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            </div>
            {/* Content */}
            <div style={{ padding: "24px 32px 32px" }}>
              <h3 style={{ fontFamily: "'Rajdhani'", fontSize: 28, fontWeight: 700, marginBottom: 10 }}>{activeService.title}</h3>
              <p style={{ color: "rgba(255,255,255,.6)", lineHeight: 1.7, marginBottom: activeService.long ? 12 : 20 }}>{activeService.short}</p>
              {activeService.long && <p style={{ color: "rgba(255,255,255,.45)", fontSize: 14, lineHeight: 1.75, marginBottom: 20 }}>{activeService.long}</p>}
              <div style={{ fontFamily: "'Rajdhani'", fontSize: 32, fontWeight: 700, color: activeService.color, marginBottom: 24 }}>{activeService.price} за диск</div>
              <button className="btn btn-grad" style={{ width: "100%", justifyContent: "center" }} disabled={sending} onClick={() => { startNewLead(); setWithQuote(false); setFormData(f => ({ ...f, service: activeService.title })); setActiveService(null); scrollTo("contact"); }}>Записаться на эту услугу</button>
            </div>
          </div>
        </div>
      )}

      {/* ── PRICE CALCULATOR ── */}
      {(() => {
        const btnBase = { border: "none", borderRadius: 50, cursor: "pointer", fontFamily: "'Rajdhani'", fontWeight: 700, fontSize: 15, transition: "all .2s", padding: "10px 20px" };
        return (
          <section id="prices" className="section-pad" style={{ padding: "80px 40px", background: "rgba(255,255,255,.015)", borderTop: "1px solid rgba(255,255,255,.06)", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
            <div style={{ maxWidth: 1100, margin: "0 auto" }}>
              <p className="section-kicker">Прозрачные цены</p>
              <h2 className="section-title">Рассчитайте <span className="grad-text">стоимость</span></h2>

              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 48, alignItems: "start", marginTop: 48 }} className="calc-grid">

                {/* Controls */}
                <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>

                  {/* Size */}
                  <div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,.4)", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14 }}>Размер дисков</div>
                    <div className="quote-sizes">
                      {sizes.map(s => (
                        <button key={s} disabled={sending} aria-pressed={calcSize === s} onClick={() => setCalcSize(s)} style={{ ...btnBase, background: calcSize === s ? "#ff6b00" : "rgba(255,255,255,.06)", color: calcSize === s ? "#fff" : "rgba(255,255,255,.6)", border: calcSize === s ? "1px solid #ff6b00" : "1px solid rgba(255,255,255,.1)" }}>{s}</button>
                      ))}
                    </div>
                  </div>

                  {/* Service */}
                  <div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,.4)", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14 }}>Услуга</div>
                    <div className="quote-types" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      {[
                        { key: 'paint', label: 'Порошковая покраска', sub: 'Грунт · Краска · Лак', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="24" height="24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/><path d="M20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg> },
                        { key: 'paintLathe', label: 'Покраска + Проточка', sub: 'Алмазная проточка в комплекте', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="24" height="24"><path d="M6 3h12l3.3 5-9.3 13-9.3-13z"/><line x1="3" y1="8" x2="21" y2="8"/><path d="M6 3l6 5 6-5"/></svg> },
                      ].map(opt => (
                        <button key={opt.key} disabled={sending} aria-pressed={calcService === opt.key} onClick={() => setCalcService(opt.key)} style={{ background: calcService === opt.key ? "linear-gradient(135deg,rgba(255,107,0,.18),rgba(255,0,128,.1))" : "rgba(255,255,255,.04)", border: `1px solid ${calcService === opt.key ? "rgba(255,107,0,.5)" : "rgba(255,255,255,.1)"}`, borderRadius: 16, padding: "16px 20px", cursor: "pointer", textAlign: "left", transition: "all .2s" }}>
                          <div style={{ marginBottom: 6, color: calcService === opt.key ? "#ff6b00" : "rgba(255,255,255,.5)" }}>{opt.icon}</div>
                          <div style={{ fontFamily: "'Rajdhani'", fontWeight: 700, fontSize: 16, color: "#fff", marginBottom: 4 }}>{opt.label}</div>
                          <div style={{ fontSize: 12, color: "rgba(255,255,255,.4)" }}>{opt.sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Count */}
                  <div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,.4)", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14 }}>Количество дисков</div>
                    <div style={{ display: "flex", gap: 10 }}>
                      {[1, 2, 3, 4].map(n => (
                        <button key={n} disabled={sending} aria-pressed={calcCount === n} onClick={() => setCalcCount(n)} style={{ ...btnBase, width: 52, height: 52, padding: 0, background: calcCount === n ? "#ff6b00" : "rgba(255,255,255,.06)", color: calcCount === n ? "#fff" : "rgba(255,255,255,.6)", border: calcCount === n ? "1px solid #ff6b00" : "1px solid rgba(255,255,255,.1)", borderRadius: 14, fontSize: 18 }}>{n}</button>
                      ))}
                    </div>
                  </div>

                  <div className="quote-colors" role="group" aria-label="Цвет">
                    <h3>Цвет</h3>
                    <div>{colors.map(color => (
                      <button key={color} disabled={sending} type="button" aria-pressed={calcColor === color}
                        onClick={() => setCalcColor(color)}>{color}</button>
                    ))}</div>
                    <p>Стандартный RAL входит в цену. Остальные цвета +{rub(liquid.perDisk)} за диск.</p>
                    {quote.extra > 0 && <p>На жидкую краску гарантия 4 года не распространяется.</p>}
                  </div>
                  <TyreOptions value={tyres} onChange={setTyres} disabled={sending} />
                </div>

                <div className="quote-result">
                  <div aria-live="polite" aria-atomic="true">
                    <div className="quote-kicker">Предварительная стоимость</div>
                    <strong>{rub(quote.total)}</strong>
                    <p>{quote.size} · {quote.count} {quote.count === 1 ? "диск" : "диска"} · {calcService === "paint" ? "Покраска" : combined}</p>
                    <p>{quote.color}</p>
                    {quote.tyre.price > 0 && <p className="quote-extra">
                      Шиномонтаж и балансировка +{rub(quote.tyre.price)}
                      {quote.tyre.surcharge > 0 && <> (в том числе {rub(quote.tyre.surcharge)} за профиль)</>}
                    </p>}
                    {quote.tyre.needsEstimate && <p className="quote-extra">Шиномонтаж не включён. Цену для этого размера уточнит мастер.</p>}
                    {quote.rush > 0 && <p className="quote-extra">Включена срочность +{rub(quote.rush)}</p>}
                    {quote.extra > 0 && <p className="quote-extra">Включена доплата за цвет +{rub(quote.extra)}</p>}
                  </div>
                  <button className="btn btn-grad" type="button" disabled={sending} onClick={() => {
                    startNewLead();
                    setWithQuote(true);
                    setSendFailed("");
                    scrollTo("contact");
                  }}>Записаться с расчётом</button>
                  <small>Финальную цену согласуем после осмотра. Ремонт бордюрки — {rub(fixed.curb)}/см.</small>
                </div>

              </div>
            </div>
          </section>
        );
      })()}

      {/* ── ABOUT ── */}
      <section id="about" className="section-pad" style={{ padding: "80px 40px", maxWidth: 1200, margin: "0 auto" }}>
        <div className="about-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
          <div>
            <p className="section-kicker">Почему выбирают нас</p>
            <h2 className="section-title">Качество,<br />которое <span className="grad-text">говорит само</span></h2>
            <p style={{ color: "rgba(255,255,255,.5)", fontSize: 16, lineHeight: 1.75, marginBottom: 36 }}>
              Красим и восстанавливаем диски, наносим надписи на суппорты. Здесь же можно переобуть машину, отполировать кузов и сделать химчистку салона.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {ADVANTAGES.map((a, i) => (
                <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start", ...(a.highlight ? { background: "linear-gradient(135deg, rgba(255,215,0,.07), rgba(255,165,0,.04))", border: "1px solid rgba(255,215,0,.25)", borderRadius: 14, padding: "12px 14px", margin: "-12px -14px" } : {}) }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: a.highlight ? "rgba(255,215,0,.12)" : "rgba(255,107,0,.08)", border: `1px solid ${a.highlight ? "rgba(255,215,0,.35)" : "rgba(255,107,0,.18)"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: a.highlight ? "#ffd700" : "#ff6b00" }}>
                    {ADVANTAGE_ICONS[i]}
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Rajdhani'", fontSize: 17, fontWeight: 700, marginBottom: 3, color: a.highlight ? "#ffd700" : "inherit" }}>{a.title}</div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,.45)", lineHeight: 1.6 }}>{a.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats cards */}
          <div className="about-stats-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {STATS.map((s, i) => (
              <div key={i} style={{
                background: i % 2 === 0 ? "linear-gradient(135deg, rgba(255,107,0,.12), rgba(255,0,128,.08))" : "rgba(255,255,255,.04)",
                border: "1px solid rgba(255,107,0,.15)", borderRadius: 20, padding: "32px 24px", textAlign: "center"
              }}>
                <div style={{ fontFamily: "'Rajdhani'", fontSize: 52, fontWeight: 700, lineHeight: 1 }} className={i % 2 === 0 ? "grad-text" : ""}>{s.value}</div>
                <div style={{ fontSize: 14, color: "rgba(255,255,255,.5)", marginTop: 8 }}>{s.label}</div>
              </div>
            ))}
            {/* Process badge */}
            <div style={{ gridColumn: "1 / -1", background: "rgba(57,255,20,.06)", border: "1px solid rgba(57,255,20,.2)", borderRadius: 20, padding: "24px", display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ color: "#39ff14", flexShrink: 0 }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg></div>
              <div>
                <div style={{ fontFamily: "'Rajdhani'", fontSize: 17, fontWeight: 700, color: "#39ff14" }}>Фото на каждом этапе</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,.45)" }}>Отправляем по запросу</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: "80px 40px", background: "rgba(255,107,0,.03)", borderTop: "1px solid rgba(255,107,0,.08)", borderBottom: "1px solid rgba(255,107,0,.08)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <p className="section-kicker" style={{ textAlign: "center" }}>Процесс работы</p>
          <h2 className="section-title" style={{ textAlign: "center", marginBottom: 64 }}>От звонка до <span className="grad-text">результата</span></h2>

          <div style={{ position: "relative" }}>
            {/* Connector line — desktop only */}
            <div className="timeline-line" style={{
              position: "absolute", top: 31, left: "calc(12.5% + 8px)", right: "calc(12.5% + 8px)", height: 1,
              backgroundImage: "repeating-linear-gradient(90deg, rgba(255,107,0,.4) 0, rgba(255,107,0,.4) 6px, transparent 6px, transparent 14px)",
            }} />

            <div className="grid-4">
              {[
                { n: "01", label: "Заявка",  title: "Позвоните или оставьте заявку", desc: "Обсудим задачу, назовём цену и назначим удобное время." },
                { n: "02", label: "Приёмка", title: "Привезите диски",               desc: "Сдаёте диски — проводим бесплатную диагностику и согласовываем объём работ." },
                { n: "03", label: "Работа",  title: "Мы работаем",                   desc: "Фото-отчёт в процессе. Стандартная покраска занимает 1–2 рабочих дня." },
                { n: "04", label: "Выдача",  title: "Забираете результат",           desc: "Принимаете работу, убеждаетесь в качестве и уезжаете довольным." },
              ].map((step, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <div style={{
                    width: 64, height: 64, borderRadius: "50%", flexShrink: 0,
                    background: "linear-gradient(135deg, rgba(255,107,0,.14), rgba(255,0,128,.08))",
                    border: "1.5px solid rgba(255,107,0,.5)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 24, position: "relative", zIndex: 1,
                    boxShadow: "0 0 28px rgba(255,107,0,.12)",
                  }}>
                    <span style={{ fontFamily: "'Rajdhani'", fontSize: 22, fontWeight: 700, background: "var(--grad)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{step.n}</span>
                  </div>
                  <span className="tag" style={{ background: "rgba(255,107,0,.1)", color: "var(--orange)", border: "1px solid rgba(255,107,0,.22)", marginBottom: 14, fontSize: 10, letterSpacing: 2 }}>{step.label}</span>
                  <h4 style={{ fontFamily: "'Rajdhani'", fontSize: 18, fontWeight: 700, marginBottom: 10, letterSpacing: .5 }}>{step.title}</h4>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,.42)", lineHeight: 1.7 }}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── BEFORE / AFTER ── */}
      <section style={{ padding: "80px 40px", maxWidth: 1200, margin: "0 auto" }}>
        <p className="section-kicker" style={{ textAlign: "center" }}>Результат работы</p>
        <h2 className="section-title" style={{ textAlign: "center", marginBottom: 48 }}>До и <span className="grad-text">после</span></h2>

        <div style={{ position: "relative", maxWidth: 860, margin: "0 auto", borderRadius: 24, overflow: "hidden", border: "1px solid rgba(255,107,0,.2)", boxShadow: "0 24px 80px rgba(255,107,0,.12)" }}>
          <img loading="lazy" decoding="async" src="/before-after.webp" width="1254" height="1254" alt="Покраска дисков до и после — BI Color" style={{ width: "100%", height: "auto", display: "block" }} />

          {/* До label */}
          <div style={{ position: "absolute", top: 20, left: 20, display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", background: "rgba(0,0,0,.6)", backdropFilter: "blur(8px)", borderRadius: 50, border: "1px solid rgba(255,255,255,.15)" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#ff5555", flexShrink: 0 }} />
            <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "#fff" }}>До</span>
          </div>

          {/* После label */}
          <div style={{ position: "absolute", bottom: 20, left: 20, display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", background: "rgba(0,0,0,.6)", backdropFilter: "blur(8px)", borderRadius: 50, border: "1px solid rgba(255,107,0,.4)" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#39ff14", flexShrink: 0, boxShadow: "0 0 6px #39ff14" }} />
            <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "#ff6b00" }}>После</span>
          </div>

          {/* Divider line */}
          <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, background: "linear-gradient(90deg, transparent, rgba(255,107,0,.6), transparent)" }} />
        </div>

        <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "rgba(255,255,255,.35)" }}>
          Порошковая покраска литых дисков — Внуково, 2026
        </p>

        {/* Full-width work-1 */}
        <div style={{ marginTop: 32, borderRadius: 16, overflow: "hidden", border: "1px solid rgba(255,255,255,.07)" }}>
          <img loading="lazy" decoding="async" src="/work-1.webp" width="1280" height="1280" alt="Примеры работ — покраска дисков BI Color" style={{ width: "100%", height: "auto", display: "block" }} />
        </div>

        {/* Gallery grid */}
        <div className="grid-2" style={{ marginTop: 16 }}>
          {["/work-5.webp", "/work-2.webp", "/work-3.webp", "/work-4.webp"].map((src, i) => (
            <div key={i} style={{ borderRadius: 16, overflow: "hidden", border: "1px solid rgba(255,255,255,.07)", aspectRatio: "16/9" }}>
              <img loading="lazy" decoding="async" src={src} alt={`Пример работы ${i + 1} — покраска дисков BI Color`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform .4s ease" }}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.04)"}
                onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── REVIEWS ── */}
      <section id="reviews" className="section-pad" style={{ padding: "80px 40px", maxWidth: 1200, margin: "0 auto" }}>
        <p className="section-kicker">Клиенты о нас</p>
        <h2 className="section-title">Что говорят <span className="grad-text">наши клиенты</span></h2>

        <div className="grid-2" style={{ marginTop: 40 }}>
          {REVIEWS.map((r, i) => (
            <div key={i} className="review-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div style={{ display: "flex", gap: 3 }}>
                  {[...Array(r.stars)].map((_, j) => <span key={j} className="star">★</span>)}
                </div>
                {r.source === "yandex" ? (
                  <a href="https://yandex.ru/maps/org/beautiful_iron/229939060915/reviews/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", background: "rgba(255,51,51,0.08)", border: "1px solid rgba(255,51,51,0.2)", borderRadius: 50, cursor: "pointer" }}>
                    <span style={{ fontSize: 13, fontWeight: 900, color: "#ff3333", lineHeight: 1 }}>Я</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#ff3333", letterSpacing: .5 }}>Яндекс</span>
                  </a>
                ) : (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", background: "rgba(0,170,255,0.08)", border: "1px solid rgba(0,170,255,0.2)", borderRadius: 50 }}>
                    <svg viewBox="0 0 24 24" fill="#00aaff" width="12" height="12"><path d="M12 2L2 22h4.5l2-4.5h7l2 4.5H22L12 2zm0 6l2.5 6.5h-5L12 8z"/></svg>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#00aaff", letterSpacing: .5 }}>Авито</span>
                  </span>
                )}
              </div>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,.65)", lineHeight: 1.7, marginBottom: 20, fontStyle: "italic" }}>«{r.text}»</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontFamily: "'Rajdhani'", fontSize: 17, fontWeight: 700 }}>{r.name}</div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,.35)" }}>{r.date}</div>
                </div>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--grad)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>
                  {r.name[0]}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 40 }}>
          <a href="https://yandex.ru/maps/org/beautiful_iron/229939060915/reviews/" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", background: "rgba(255,51,51,0.06)", border: "1px solid rgba(255,51,51,0.2)", borderRadius: 50, color: "rgba(255,255,255,0.75)", textDecoration: "none", fontSize: 14, transition: "all .2s" }}>
            <span style={{ fontSize: 16, fontWeight: 900, color: "#ff3333", lineHeight: 1 }}>Я</span>
            Отзывы на Яндексе
          </a>
          <a href="https://www.avito.ru/odintsovo/predlozheniya_uslug/poroshkovaya_pokraska_diskov_restavratsiya_oshipovka_4511357658" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", background: "rgba(0,170,255,0.06)", border: "1px solid rgba(0,170,255,0.2)", borderRadius: 50, color: "rgba(255,255,255,0.75)", textDecoration: "none", fontSize: 14, transition: "all .2s" }}>
            <svg viewBox="0 0 24 24" fill="#00aaff" width="16" height="16"><path d="M12 2L2 22h4.5l2-4.5h7l2 4.5H22L12 2zm0 6l2.5 6.5h-5L12 8z"/></svg>
            Отзывы на Авито
          </a>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" style={{ padding: "80px 40px", maxWidth: 860, margin: "0 auto" }}>
        <p className="section-kicker">Вопросы и ответы</p>
        <h2 style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: "clamp(32px, 5vw, 56px)", lineHeight: 1.05, letterSpacing: 1, marginBottom: 20 }}>Часто <span className="grad-text">спрашивают</span></h2>
        <div style={{ marginTop: 48, display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            {
              q: "Что такое технология Димет?",
              a: "Димет (динамическое металлизирование) — это холодное газодинамическое напыление металлического порошка. В отличие от сварки, диск не нагревается, структура алюминиевого сплава полностью сохраняется. Итог: восстановленное место прочнее заводского литья и не боится повторных нагрузок."
            },
            {
              q: "Что такое алмазная проточка дисков?",
              a: "Это обработка лицевой поверхности диска на токарном станке с ЧПУ. Алмазный резец снимает тончайший слой металла, открывая зеркальный блеск. Результат — заводской «бриллиантовый» эффект, который не достичь полировкой. Особенно эффектно смотрится в сочетании с покраской обода в контрастный цвет."
            },
            {
              q: "Чем отличается цвет Графит от Алюмохрома?",
              a: "Графит — тёмно-серый насыщенный цвет с лёгким металлическим отблеском, смотрится строго и спортивно. Алюмохром (Aluma) — имитирует полированный алюминий или хром: светло-серебристый, почти зеркальный. Для этих цветов используем жидкую краску. Доплата зависит от количества дисков, её видно в калькуляторе."
            },
            {
              q: "Почему порошковая покраска лучше жидкой краски?",
              a: "Порошковое покрытие наносится в три слоя — грунт, краска, лак — и запекается в печи при высокой температуре. Это даёт покрытие прочнее заводского: устойчивое к сколам, реагентам, мойке высокого давления и перепадам температур. Гарантия 4 года распространяется на порошковое покрытие. На участки с жидкой краской эта гарантия не действует."
            },
            {
              q: "Можно ли покрасить один диск, а не весь комплект?",
              a: "Да, красим любое количество — от одного диска. Но если важен одинаковый оттенок на всех четырёх, рекомендуем сдавать комплектом: цвет порошка подбирается под партию, и даже одна и та же формула может чуть отличаться при разных замесах."
            },
            {
              q: "Сколько времени занимает работа?",
              a: "Стандартная покраска занимает 1–2 рабочих дня, кастомный дизайн комплекта — 3–5 рабочих дней. Срочная покраска за 24 часа возможна по согласованию с мастером с доплатой " + expressPct + "%. Точные сроки называем при приёмке после осмотра."
            },
            {
              q: "Можно ли восстановить диск с трещиной?",
              a: "Зависит от характера и места трещины. Небольшие трещины в теле диска устраняем аргонной сваркой или технологией Димет. Трещины в зоне крепёжных отверстий или сквозные повреждения обода — повод для замены: такой диск небезопасен даже после ремонта. Оцениваем бесплатно при осмотре."
            },
            {
              q: "Вы забираете диски на дому?",
              a: "Да. Если вы находитесь во Внуково или близлежащих районах — заберём диски сами и привезём обратно бесплатно. Уточнить зону доставки и договориться о времени можно по телефону или в мессенджере."
            },
          ].map((item, i) => (
            <div key={i} style={{ border: `1px solid ${openFaq === i ? "rgba(255,107,0,.35)" : "rgba(255,255,255,.08)"}`, borderRadius: 16, overflow: "hidden", transition: "border-color .2s" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ width: "100%", background: openFaq === i ? "rgba(255,107,0,.06)" : "rgba(255,255,255,.02)", border: "none", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", gap: 16, textAlign: "left", transition: "background .2s" }}>
                <span style={{ fontFamily: "'Rajdhani'", fontSize: 17, fontWeight: 700, color: "#fff" }}>{item.q}</span>
                <span style={{ color: "#ff6b00", fontSize: 20, flexShrink: 0, transition: "transform .2s", transform: openFaq === i ? "rotate(45deg)" : "rotate(0deg)" }}>+</span>
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 24px 20px", fontSize: 15, color: "rgba(255,255,255,.55)", lineHeight: 1.75 }}>{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── CONTACT FORM ── */}
      <section id="contact" className="section-pad" style={{ padding: "80px 40px", background: "linear-gradient(135deg, rgba(255,107,0,.06) 0%, rgba(255,0,128,.04) 100%)", borderTop: "1px solid rgba(255,107,0,.1)" }}>
        <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
          <p className="section-kicker">Записаться</p>
          <h2 className="section-title">Оставьте заявку —<br /><span className="grad-text">мы перезвоним</span></h2>
          <p style={{ color: "rgba(255,255,255,.45)", fontSize: 15, marginBottom: 40 }}>
            Бесплатная консультация и расчёт стоимости. Без обязательств.
          </p>

          {receipt ? (
            <div role="status" style={{ padding: "48px 32px", background: "rgba(57,255,20,.08)", border: "1px solid rgba(57,255,20,.25)", borderRadius: 24 }}>
              <div style={{ marginBottom: 16, color: "#39ff14" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="64" height="64"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
              <h3 style={{ fontFamily: "'Rajdhani'", fontSize: 26, fontWeight: 700, color: "#39ff14", marginBottom: 12 }}>Заявка принята!</h3>
              <p style={{ color: "rgba(255,255,255,.5)" }}>Номер заявки <b>{receipt}</b>. Мастер свяжется с вами в рабочее время.</p>
              <button className="btn btn-outline btn-sm" style={{marginTop: 20}} onClick={startNewLead}>Новая заявка</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16, textAlign: "left" }}>
              {withQuote && (
                <div className="booking-recap">
                  <div>
                    <span className="quote-kicker">Ваш расчёт</span>
                    <strong>{rub(quote.total)}</strong>
                  </div>
                  <b>{selectedService}</b>
                  <small style={{display: "block"}}>Предварительно, до осмотра</small>
                  <p>{quote.size} · {quote.count} {quote.count === 1 ? "диск" : "диска"} · {quote.color}</p>
                  {quote.tyre.mode !== "none" && <p>{tyreDetail(quote.tyre)}</p>}
                  <button type="button" disabled={sending} onClick={() => scrollTo("prices")}>Изменить расчёт ↑</button>
                </div>
              )}
              {activePromo && <div className="booking-promo">{activePromo}
                <button type="button" disabled={sending} onClick={() => setPromotion("")}>Убрать</button>
              </div>}
              <div className="grid-2">
                <div>
                  <label htmlFor="lead-name" style={{ fontSize: 13, color: "rgba(255,255,255,.4)", display: "block", marginBottom: 8, letterSpacing: .5 }}>Ваше имя</label>
                  <input id="lead-name" autoComplete="name" maxLength={100} disabled={sending} className="input-field" placeholder="Александр" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="lead-phone" style={{ fontSize: 13, color: "rgba(255,255,255,.4)", display: "block", marginBottom: 8, letterSpacing: .5 }}>Телефон</label>
                  <input className="input-field" id="lead-phone" autoComplete="tel" disabled={sending} placeholder="+7 XXX XXX XX XX" value={formData.phone} onChange={handlePhoneChange} inputMode="tel" />
                </div>
              </div>
              <div>
                <label htmlFor="lead-service" style={{ fontSize: 13, color: "rgba(255,255,255,.4)", display: "block", marginBottom: 8, letterSpacing: .5 }}>Услуга</label>
                <select className="input-field" id="lead-service" disabled={sending} value={selectedService} onChange={e => {
                  setWithQuote(false);
                  if (promotion === trip?.promo) setPromotion("");
                  setFormData({ ...formData, service: e.target.value });
                }}>
                  <option value="">Выберите услугу</option>
                  <option value={combined}>{combined}</option>
                  {SERVICES.map(s => <option key={s.id} value={s.title}>{s.title}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="lead-comment" style={{ fontSize: 13, color: "rgba(255,255,255,.4)", display: "block", marginBottom: 8, letterSpacing: .5 }}>Комментарий (необязательно)</label>
                <textarea id="lead-comment" maxLength={1000} disabled={sending} className="input-field" rows={3} placeholder={tripActive ? "Когда хотите оставить и забрать машину? Укажите даты, время и модель авто" : selectedService === "Ремонт и восстановление" ? "Укажите диаметр диска и опишите повреждение" : selectedService === "Покраска суппортов" ? "Модель авто, количество суппортов, цвет и текст надписи" : "Опишите задачу, марку авто, размер дисков..."} value={formData.comment} onChange={e => setFormData({ ...formData, comment: e.target.value })} style={{ resize: "vertical" }} />
              </div>
              {bcEnabled && (
                <input type="text" name="website" value={honeypot} onChange={e => setHoneypot(e.target.value)}
                  tabIndex={-1} autoComplete="off" aria-hidden="true"
                  style={{ position: "absolute", left: "-10000px", width: 1, height: 1, opacity: 0, overflow: "hidden" }} />
              )}
              {bcEnabled && <SmartCaptcha ref={leadCaptchaRef} onToken={setLeadCaptcha} />}
              <button className="btn btn-grad" onClick={handleSubmit} disabled={!canSend} style={{ width: "100%", justifyContent: "center", marginTop: 8, padding: "18px", fontSize: 18, opacity: (!canSend) ? 0.5 : 1, cursor: (!canSend) ? "not-allowed" : "pointer" }}>
                {sending ? (
                  <><svg style={{ animation: "spin 0.8s linear infinite", flexShrink: 0 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" width="18" height="18"><circle cx="12" cy="12" r="10" strokeOpacity="0.25"/><path d="M22 12A10 10 0 0012 2"/></svg> Отправка…</>
                ) : (
                  <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> {sendFailed ? "Отправить ещё раз" : "Отправить заявку"}</>
                )}
              </button>
              {(sendFailed || !bcEnabled) && (
                <p role="alert" style={{ fontSize: 14, color: "#ff9a9a", textAlign: "center" }}>
                  {leadErrors[bcEnabled ? sendFailed : "disabled"] || "Не удалось подтвердить запись. Данные остались в форме, попробуйте ещё раз."}{" "}
                  <a style={{color:"inherit"}} href="tel:+79251101052">Позвонить в мастерскую</a>
                </p>
              )}
              <p style={{ fontSize: 12, color: "rgba(255,255,255,.25)", textAlign: "center" }}>
                Нажимая кнопку, вы соглашаетесь с обработкой персональных данных
              </p>
            </div>
          )}

          {/* Quick contact */}
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap", marginTop: 40 }}>
            {[
              {
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.7A2 2 0 012.18 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.56-.56a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92v2z"/></svg>,
                label: "+7 (925) 110-10-52", color: "#ff6b00", href: "tel:+79251101052",
              },
              {
                icon: <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M15.684 0H8.316C1.592 0 0 1.592 0 8.316v7.368C0 22.408 1.592 24 8.316 24h7.368C22.408 24 24 22.408 24 15.684V8.316C24 1.592 22.391 0 15.684 0zm3.692 17.123h-1.744c-.66 0-.862-.525-2.049-1.713-1.033-1.01-1.49-1.135-1.744-1.135-.356 0-.458.102-.458.593v1.558c0 .424-.135.678-1.253.678-1.846 0-3.896-1.118-5.335-3.202C4.624 10.857 4 8.408 4 7.932c0-.254.102-.491.593-.491h1.744c.44 0 .61.203.78.677.863 2.49 2.303 4.675 2.896 4.675.22 0 .322-.102.322-.66V9.467c-.068-1.185-.695-1.287-.695-1.71 0-.203.17-.407.44-.407h2.744c.373 0 .508.203.508.643v3.473c0 .372.17.508.271.508.22 0 .407-.136.813-.542 1.253-1.406 2.151-3.574 2.151-3.574.119-.254.322-.491.763-.491h1.744c.525 0 .643.27.525.643-.22 1.017-2.354 4.031-2.354 4.031-.186.305-.254.44 0 .78.186.254.796.779 1.203 1.253.745.847 1.32 1.558 1.473 2.049.17.474-.085.712-.609.712z"/></svg>,
                label: "ВКонтакте", color: "#4680c2", href: "https://vk.ru/club41751380",
              },
              {
                icon: <svg viewBox="0 0 720 720" fill="currentColor" fillRule="evenodd" width="20" height="20"><path d="M350.4,9.6C141.8,20.5,4.1,184.1,12.8,390.4c3.8,90.3,40.1,168,48.7,253.7,2.2,22.2-4.2,49.6,21.4,59.3,31.5,11.9,79.8-8.1,106.2-26.4,9-6.1,17.6-13.2,24.2-22,27.3,18.1,53.2,35.6,85.7,43.4,143.1,34.3,299.9-44.2,369.6-170.3C799.6,291.2,622.5-4.6,350.4,9.6h0ZM269.4,504c-11.3,8.8-22.2,20.8-34.7,27.7-18.1,9.7-23.7-.4-30.5-16.4-21.4-50.9-24-137.6-11.5-190.9,16.8-72.5,72.9-136.3,150-143.1,78-6.9,150.4,32.7,183.1,104.2,72.4,159.1-112.9,316.2-256.4,218.6h0Z"/></svg>,
                label: "MAX", color: "#5b8af5", href: contactLinks.max,
              },
              {
                icon: <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 2L2 22h4.5l2-4.5h7l2 4.5H22L12 2zm0 6l2.5 6.5h-5L12 8z"/></svg>,
                label: "Авито", color: "#00aaff", href: "https://www.avito.ru/odintsovo/predlozheniya_uslug/poroshkovaya_pokraska_diskov_restavratsiya_oshipovka_4511357658",
              },
            ].map(({ icon, label, color, href }, i) => (
              <a key={i} href={href} target={href.startsWith("tel:") ? "_self" : "_blank"} rel="noopener noreferrer" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8, padding: "12px 20px", background: color + "0f", border: `1px solid ${color}33`, borderRadius: 50, cursor: "pointer", transition: "all .2s" }}>
                <span style={{ color, display: "flex", alignItems: "center" }}>{icon}</span>
                <span style={{ fontFamily: "'Rajdhani'", fontSize: 15, fontWeight: 600, color }}>{label}</span>
              </a>
            ))}
          </div>

          {/* Address */}
          <div style={{ marginTop: 24, display: "flex", justifyContent: "center" }}>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontFamily: "'Rajdhani'", fontSize: 16, fontWeight: 600, color: "rgba(255,255,255,.5)", letterSpacing: 0.3, marginBottom: 12, textAlign: "center" }}>
                Москва, пос. Внуково, Центральная ул., 18с2
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
                <a
                  href="https://yandex.ru/maps/org/beautiful_iron/229939060915/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", background: "rgba(255,107,0,0.06)", border: "1px solid rgba(255,107,0,0.15)", borderRadius: 50, transition: "all .2s" }}
                >
                  <span style={{ color: "#ff6b00", flexShrink: 0, display: "flex" }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  </span>
                  <span style={{ fontFamily: "'Rajdhani'", fontSize: 15, fontWeight: 600, color: "#ff6b00" }}>Яндекс Карты</span>
                </a>
                <a
                  href="https://maps.app.goo.gl/5FAiYuqtT4qZs4dm6"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", background: "rgba(66,133,244,0.06)", border: "1px solid rgba(66,133,244,0.2)", borderRadius: 50, transition: "all .2s" }}
                >
                  <span style={{ flexShrink: 0, display: "flex" }}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#4285F4"/><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="url(#gm)" opacity=".15"/><circle cx="12" cy="9" r="2.5" fill="#fff"/><defs><linearGradient id="gm" x1="5" y1="2" x2="19" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#34A853"/><stop offset=".5" stopColor="#FBBC05"/><stop offset="1" stopColor="#EA4335"/></linearGradient></defs></svg>
                  </span>
                  <span style={{ fontFamily: "'Rajdhani'", fontSize: 15, fontWeight: 600, color: "#4285F4" }}>Google Maps</span>
                </a>
                <a
                  href="https://2gis.ru/moscow/firm/70000001091871156"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", background: "rgba(39,174,96,0.06)", border: "1px solid rgba(39,174,96,0.2)", borderRadius: 50, transition: "all .2s" }}
                >
                  <span style={{ color: "#27ae60", flexShrink: 0, display: "flex" }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  </span>
                  <span style={{ fontFamily: "'Rajdhani'", fontSize: 15, fontWeight: 600, color: "#27ae60" }}>2ГИС</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── ORDER STATUS MODAL ── */}
      {statusOpen && <OrderStatusModal onClose={() => setStatusOpen(false)} />}

      {/* ── PRIVACY MODAL ── */}
      {privacyOpen && (
        <div className="modal-overlay" onClick={() => setPrivacyOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{
            maxWidth: 640, maxHeight: "80vh", display: "flex", flexDirection: "column", padding: 0, overflow: "hidden"
          }}>
            {/* Header */}
            <div style={{ padding: "28px 36px 20px", borderBottom: "1px solid rgba(255,255,255,.07)", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
              <div>
                <div style={{ fontFamily: "'Rajdhani'", fontSize: 22, fontWeight: 700, letterSpacing: 1 }}>Политика конфиденциальности</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,.3)", marginTop: 4 }}>Последнее обновление: май 2026</div>
              </div>
              <button onClick={() => setPrivacyOpen(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,.4)", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>✕</button>
            </div>
            {/* Scrollable content */}
            <div style={{ padding: "24px 36px 32px", overflowY: "auto", fontSize: 14, color: "rgba(255,255,255,.55)", lineHeight: 1.8 }}>
              {[
                ["1. Общие положения", "Настоящая политика конфиденциальности определяет порядок обработки и защиты персональных данных пользователей сайта BI Color (далее — Сайт). Используя Сайт и заполняя форму заявки, вы соглашаетесь с условиями настоящей политики."],
                ["2. Какие данные мы собираем", "При отправке заявки через форму на Сайте мы собираем следующие данные:\n• Имя\n• Номер телефона\n• Выбранная услуга\n• Комментарий (если указан)\n\nДанные передаются через защищённое соединение."],
                ["3. Цели обработки данных", "Собранные данные используются исключительно для:\n• Связи с вами по вопросу оставленной заявки\n• Записи на услугу и согласования удобного времени\n\nМы не используем ваши данные для маркетинговых рассылок без вашего согласия."],
                ["4. Передача данных третьим лицам", "Ваши персональные данные не передаются и не продаются третьим лицам. Данные используются исключительно сотрудниками BI Color для обработки вашей заявки."],
                ["5. Файлы cookie и аналитика", "С вашего согласия Яндекс Метрика использует cookie для анализа посещений. Выбор сохраняется в браузере. Чтобы изменить его, очистите данные сайта и обновите страницу."],
                ["6. Хранение и удаление данных", "Данные хранятся в течение срока, необходимого для обработки заявки. По вашему запросу мы удалим ваши персональные данные в течение 5 рабочих дней."],
                ["7. Ваши права", "Вы имеете право:\n• Запросить информацию о хранящихся данных\n• Потребовать исправления или удаления данных\n• Отозвать согласие на обработку данных\n\nДля реализации прав свяжитесь с нами по телефону +7 (925) 110-10-52."],
                ["8. Контакты", "По всем вопросам, связанным с обработкой персональных данных:\nТелефон: +7 (925) 110-10-52\nАдрес: г. Москва, пос. Внуково, Центральная ул., 18с2"],
              ].map(([title, text], i) => (
                <div key={i} style={{ marginBottom: 24 }}>
                  <div style={{ fontFamily: "'Rajdhani'", fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 8, letterSpacing: .5 }}>{title}</div>
                  <div style={{ whiteSpace: "pre-line" }}>{text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── FOOTER ── */}
      <footer style={{ background: "#050508", borderTop: "1px solid rgba(255,255,255,.05)" }}>
        <div className="footer-inner" style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 40, marginBottom: 40 }}>
            <div style={{ maxWidth: 280 }}>
              <div style={{ marginBottom: 16 }}>
                <Logo />
              </div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,.35)", lineHeight: 1.7 }}>
                Профессиональный сервис по покраске, проточке и восстановлению литых дисков.
              </p>
            </div>
            <div>
              <div style={{ fontFamily: "'Rajdhani'", fontSize: 13, fontWeight: 600, letterSpacing: 2, color: "rgba(255,255,255,.3)", marginBottom: 16, textTransform: "uppercase" }}>Услуги</div>
              {SERVICES.slice(0, 5).map(s => (
                <div key={s.id} onClick={() => scrollTo("services")} style={{ fontSize: 14, color: "rgba(255,255,255,.45)", marginBottom: 10, cursor: "pointer" }}>{s.title}</div>
              ))}
            </div>
            <div>
              <div style={{ fontFamily: "'Rajdhani'", fontSize: 13, fontWeight: 600, letterSpacing: 2, color: "rgba(255,255,255,.3)", marginBottom: 16, textTransform: "uppercase" }}>Контакты</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,.45)", marginBottom: 10 }}>+7 (965) 213-09-99</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,.45)", marginBottom: 10 }}>+7 (925) 110-10-52</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,.45)", marginBottom: 10 }}>Ежедневно с 10:00 до 19:00</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,.45)", marginBottom: 16 }}>г. Москва, пос. Внуково, Центральная ул., 18с2</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {[
                  { label: "ВКонтакте", color: "#4680c2", href: "https://vk.ru/club41751380" },
                  { label: "Telegram", color: "#00d4ff", href: contactLinks.telegram },
                  { label: "Авито", color: "#00aaff", href: "https://www.avito.ru/odintsovo/predlozheniya_uslug/poroshkovaya_pokraska_diskov_restavratsiya_oshipovka_4511357658" },
                  { label: "2ГИС", color: "#27ae60", href: "https://2gis.ru/moscow/firm/70000001091871156" },
                ].map(({ label, color, href }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, fontFamily: "'Rajdhani'", fontWeight: 600, color, letterSpacing: 0.5, textDecoration: "none", padding: "4px 12px", border: `1px solid ${color}33`, borderRadius: 50 }}>{label}</a>
                ))}
              </div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,.05)", paddingTop: 24, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,.2)" }}>© 2026 BI Color. Все права защищены.</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,.2)", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }} onClick={() => setPrivacyOpen(true)}>Политика конфиденциальности</div>
          </div>
          <p style={{ margin: "12px 0 0", fontSize: 13, color: "rgba(255,255,255,.55)" }}>
            Заказы и уведомления клиентам — в CRM <a href="https://omoyboks.ru/?utm_source=bi-color.ru&utm_medium=referral&utm_campaign=footer" style={{ color: "inherit", textUnderlineOffset: 3 }}>О мой бокс!</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
