import { caliperRows, diskGroups, fixed, from, liquid, rub, tyreRates, wheelTotal } from "../lib/prices";
import { servicePages } from "../lib/booking";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { SiteHeader } from "../components/SiteHeader";

const PHONES = [
  { label: "+7 (925) 110-10-52", href: "tel:+79251101052" },
];

const ICON_TIRE = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="12" y1="15" x2="12" y2="22"/><line x1="2" y1="12" x2="9" y2="12"/><line x1="15" y1="12" x2="22" y2="12"/></svg>;
const ICON_PAINT =<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/><path d="M20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>;
const ICON_DIAMOND = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><path d="M6 3h12l3.3 5-9.3 13-9.3-13z"/><line x1="3" y1="8" x2="21" y2="8"/><path d="M6 3l6 5 6-5"/></svg>;
const ICON_WRENCH = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>;
const ICON_FLAME = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><path d="M12 2C9.5 6.5 7 9 7 13a5 5 0 0010 0c0-3.5-1.5-5.5-3-7 0 1.5-.5 2.5-1 3C12.5 7 12.5 4 12 2z"/></svg>;
const ICON_CHAT = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="28" height="28"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>;

function diskRows(service) {
  return diskGroups(service).map(({ label, price }) => ({
    name: label, price: rub(price), set: rub(price * 4),
  }));
}
const surcharge = {
  name: "Графит, алюмохром или титан",
  price: "+" + rub(liquid.perDisk), set: "+" + rub(4 * liquid.perDisk),
};
const PRICE_SECTIONS = [
  {
    id: "pokraska", title: "Покраска дисков", color: "#ff6b00", icon: ICON_PAINT,
    href: servicePages.paint, note: "Стандартный цвет RAL",
    items: [...diskRows("paint"), surcharge],
  },
  {
    id: "combo", title: "Покраска + проточка", color: "#00d4ff", icon: ICON_DIAMOND,
    href: servicePages.lathe, note: "Цена за обе работы",
    items: [...diskRows("paintLathe"), surcharge],
  },
  {
    id: "prochka", title: "Отделка дисков", color: "#bf6bff", icon: ICON_DIAMOND,
    note: "За один диск",
    items: [
      { name: "Алмазная проточка", price: rub(fixed.lathe), href: servicePages.lathe },
      { name: "Двухцветный дизайн", price: from(fixed.custom), href: servicePages.custom },
      { name: "Полировка", price: from(fixed.polish) },
      { name: "Антикоррозийная обработка", price: from(fixed.anticor) },
    ],
  },
  {
    id: "remont", title: "Ремонт и восстановление", color: "#ff5794", icon: ICON_WRENCH,
    href: servicePages.repair, note: "Окончательная стоимость после осмотра",
    items: [
      ...diskGroups("repair").map(({ label, price }) => ({ name: "Правка диска " + label, price: from(price) })),
      { name: "Ремонт бордюрки, за 1 см", price: rub(fixed.curb) },
      { name: "Аргонная сварка", price: from(fixed.weld) },
    ],
  },
  {
    id: "supporty", title: "Покраска суппортов", color: "#ffda22", icon: ICON_FLAME,
    href: servicePages.supporty, note: "Снятие и ремкомплекты оплачиваются отдельно",
    items: caliperRows.map(([name, price]) => ({ name, price })),
  },
  {
    id: "shinomontazh", title: "Шиномонтаж", color: "#00d4ff", icon: ICON_TIRE,
    href: servicePages.tyre, note: "Легковые авто · снятие, установка, шиномонтаж и балансировка",
    items: Object.entries(tyreRates.cat1).map(([name, row]) => ({
      name, price: rub(wheelTotal(row)), set: rub(wheelTotal(row) * 4),
    })),
  },
];

export default function Tseny() {
  return (
    <div style={{ fontFamily: "'Nunito', sans-serif", background: "#08090c", color: "#fff", minHeight: "100vh" }}>
      <Helmet>
        <title>Прайс-лист — цены на покраску и ремонт дисков в Москве | BI Color</title>
        <meta name="description" content="Цены на покраску дисков, алмазную проточку, ремонт и восстановление, покраску суппортов в Москве. BI Color, Внуково." />
        <link rel="canonical" href="https://bi-color.ru/tseny" />
        <meta property="og:title" content="Прайс-лист — BI Color" />
        <meta property="og:description" content="Цены на все услуги: покраска дисков, алмазная проточка, ремонт, суппорты." />
        <meta property="og:image" content="https://bi-color.ru/og-image.png" />
      </Helmet>

      <style>{`
        .tseny-main [id] { scroll-margin-top: 80px; }
        .price-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 32px; font-size: 16px; }
        .price-row + .price-row { border-top: 1px solid #ffffff10; }
        .price-row.set { display: grid; grid-template-columns: minmax(0,1fr) repeat(2, minmax(82px, 22%)); }
        .price-row > :not(:first-child) { white-space: nowrap; text-align: right; }
        .price-row > :first-child { overflow-wrap: anywhere; color: #ddd; }
        .price-row a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
        .price-row.labels { font-size: 14px; color: #bbb; }
        @media (max-width: 500px) {
          .price-row { gap: 6px; font-size: 14px; }
          .price-row.set { grid-template-columns: minmax(0,1fr) 74px 80px; }
          .price-row.labels { font-size: 12px; }
          .price-row.set.extra > :first-child { grid-column: 1 / -1; }
          .price-row.set.extra b:first-of-type { grid-column: 2; }
        }
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700&family=Rajdhani:wght@500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        a { color: inherit; text-decoration: none; }
        @media (max-width: 768px) {
          .price-head, .price-row { padding: 16px !important; }
          .tseny-hero { padding: 100px 20px 32px !important; }
          .tseny-main { padding: 0 16px 80px !important; }
          .site-hdr-nav { display: none !important; }
        }
      `}</style>

      {/* HEADER */}
      <SiteHeader />

      {/* HERO */}
      <section className="tseny-hero" style={{ padding: "130px 40px 60px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          <Link to="/" style={{ fontFamily: "'Rajdhani'", fontSize: 13, color: "rgba(255,255,255,.35)", letterSpacing: 1 }}>Главная</Link>
          <span style={{ color: "rgba(255,255,255,.2)" }}>›</span>
          <span style={{ fontFamily: "'Rajdhani'", fontSize: 13, color: "rgba(255,107,0,.7)", letterSpacing: 1 }}>Прайс-лист</span>
        </div>
        <h1 style={{ fontFamily: "'Rajdhani'", fontWeight: 700, fontSize: "clamp(40px, 6vw, 72px)", lineHeight: 1, letterSpacing: 1, marginBottom: 20 }}>
          Цены на{" "}
          <span style={{ background: "linear-gradient(135deg,#ff6b00,#ff0080)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            все услуги
          </span>
        </h1>
        <p style={{ fontSize: 17, color: "rgba(255,255,255,.45)", lineHeight: 1.75, maxWidth: 560 }}>
          Финальная стоимость уточняется после осмотра. Бесплатная диагностика — без записи. <Link style={{color:"#ff984e"}} to="/#prices">Рассчитать покраску →</Link>
        </p>
      </section>

      {/* PRICE SECTIONS */}
      <main className="tseny-main" style={{ padding: "0 40px 100px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {PRICE_SECTIONS.map((section) => (
            <div id={section.id} key={section.id} style={{
              background: "rgba(255,255,255,.03)",
              border: `1px solid ${section.color}22`,
              borderRadius: 24, overflow: "hidden",
            }}>
              {/* Section header */}
              <div className="price-head" style={{
                padding: "24px 32px",
                background: `${section.color}0a`,
                borderBottom: `1px solid ${section.color}18`,
                display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ color: section.color, flexShrink: 0 }}>{section.icon}</div>
                  <div>
                    <div style={{ fontFamily: "'Rajdhani'", fontSize: 24, fontWeight: 700 }}>{section.title}</div>
                    {section.note && <div style={{ fontSize: 13, color: "rgba(255,255,255,.72)", marginTop: 2 }}>{section.note}</div>}
                  </div>
                </div>
                {section.href && <Link to={section.href} style={{
                  fontFamily: "'Rajdhani'", fontSize: 14, fontWeight: 600,
                  color: section.color, letterSpacing: 1,
                }}>
                  Подробнее →
                </Link>}
              </div>
              {/* Price rows */}
              <div>
                {section.items[0].set && <div className="price-row set labels">
                  <span>Диаметр</span>
                  <span>{section.id === "shinomontazh" ? "Колесо" : "Диск"}</span>
                  <span>4 шт.</span>
                </div>}
                {section.items.map(item => (
                  <div key={item.name} className={"price-row" + (item.set ? " set" : "") + (item === surcharge ? " extra" : "")}>
                    <span>{item.href ? <Link to={item.href}>{item.name} →</Link> : item.name}</span>
                    <b style={{ color: section.color }}>{item.price}</b>
                    {item.set && <b style={{ color: section.color }}>{item.set}</b>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom note */}
        <div style={{
          marginTop: 48, padding: "28px 32px",
          background: "rgba(57,255,20,.05)", border: "1px solid rgba(57,255,20,.2)",
          borderRadius: 20, display: "flex", gap: 20, alignItems: "flex-start",
        }}>
          <div style={{ color: "#39ff14", flexShrink: 0 }}>{ICON_CHAT}</div>
          <div>
            <div style={{ fontFamily: "'Rajdhani'", fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Точная цена — после осмотра</div>
            <div style={{ fontSize: 14, color: "rgba(255,255,255,.45)", lineHeight: 1.7 }}>
              Звоните или приезжайте без записи — бесплатно оценим состояние дисков и назовём финальную стоимость работ.
              Ежедневно 10:00–19:00. Москва, пос. Внуково, Центральная ул., 18с2.
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap" }}>
              {PHONES.map(p => (
                <a key={p.href} href={p.href} style={{
                  fontFamily: "'Rajdhani'", fontSize: 16, fontWeight: 700, color: "#39ff14",
                }}>
                  {p.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer style={{ background: "#050508", borderTop: "1px solid rgba(255,255,255,.05)", padding: "32px 40px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
          <Link to="/"><Logo /></Link>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,.25)" }}>© 2025 BI Color · bi-color.ru</div>
        </div>
      </footer>
    </div>
  );
}
