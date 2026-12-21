import { bookingLink, servicePages } from "../lib/booking";
import { fixed, from, rub, singleCaliper } from "../lib/prices";
import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader";
import { Logo } from "../components/Logo";
import { caliperMeta as meta } from "../lib/caliperMeta";
import "./PokraskaSupportov.css";

const booking = bookingLink(servicePages.supporty);
const phone = "tel:+79251101052";
const photos = [
  { src: "lettering", alt: "Красная надпись на жёлтом тормозном суппорте крупным планом", label: "Жёлтый глянец · красная надпись" },
  { src: "detail", position: "50% 58%", alt: "Покрашенный суппорт с надписью на автомобиле", label: "Жёлтый глянец · на автомобиле" },
  { src: "brembo-red-pair", position: "50% 25%", alt: "Два красных суппорта Brembo с белой надписью", label: "Красный глянец · белая надпись" },
  { src: "brembo-teal", position: "50% 68%", alt: "Бирюзовый суппорт Brembo с чёрной надписью", label: "Бирюзовый · чёрная надпись" },
  { src: "purple-close", alt: "Суппорт с покрытием фиолетовый металлик", label: "Фиолетовый металлик · без надписи" },
];
const steps = [
  { src: "prep", title: "Подготовка металла", alt: "Очищенные суппорт и скоба перед покраской",
    text: "Удаляем старое покрытие, ржавчину и тормозную пыль. Обезжириваем поверхность и готовим её к покраске." },
  { src: "pair", title: "Цвет и надпись", alt: "Два готовых жёлтых суппорта с красными буквами на столе в мастерской",
    text: "Для этой пары выбрали жёлтый глянец. Буквы по краям сделали крупнее, а цифры уместили прямо над вырезом корпуса." },
  { src: "fitted", title: "На автомобиле", alt: "Установленный жёлтый суппорт с красной надписью рядом с тормозным диском",
    text: "На месте видно, как надпись повторяет изгиб суппорта. Красные буквы хорошо читаются на жёлтом фоне." },
];
const faq = [
  ["Сколько стоит покраска суппортов с надписью?", "Один суппорт — " + from(singleCaliper) + ", комплект из четырёх — " + rub(fixed.caliper_set) + ". Снятие, разборку и сборку на автомобиле считаем отдельно. Для расчёта укажите модель автомобиля, количество суппортов, цвет и текст. Итоговую цену с надписью согласуем до начала работы."],
  ["Что можно написать на суппорте?", "Любой текст, например ваши инициалы, название клуба или модели автомобиля. Если есть эскиз, пришлите его в Telegram. Если нет, достаточно текста. Подберём размер и расположение букв под форму детали."],
  ["Можно заказать покраску без надписи?", "Да. Выберите однотонное покрытие по палитре RAL. Можно подобрать оттенок в тон кузову или сделать яркий акцент за спицами диска."],
  ["Нужно ли снимать суппорты?", "Для равномерного покрытия со всех сторон рекомендуем красить снятые детали. Если хотите приехать на машине, заранее обсудите с мастером снятие и установку."],
  ["Какую краску вы используете?", "Для тормозных суппортов используем термостойкую порошковую краску. Покрытие запекаем в печи."],
  ["Можно покрасить диски и суппорты вместе?", "Да, цвета дисков и суппортов можно подобрать вместе. Стоимость покраски дисков рассчитаем отдельно по диаметру и состоянию."],
];

function Arrow({ back = false }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={back ? "M20 12H4m7-7-7 7 7 7" : "M4 12h16m-7-7 7 7-7 7"} />
  </svg>;
}

function Gallery() {
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  const start = useRef(null);
  const current = photos[index];
  const move = delta => setIndex(i => (i + delta + photos.length) % photos.length);
  const swipe = {
    onTouchStart(e) { start.current = e.touches.length === 1 ? e.touches[0] : null; },
    onTouchEnd(e) {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.clientX;
      const dy = e.changedTouches[0].clientY - start.current.clientY;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
      start.current = null;
    },
  };
  const controls = <div className="cp-controls">
    <span aria-live="polite">{current.label}</span>
    <button type="button" aria-label="Предыдущее фото" onClick={() => move(-1)}><Arrow back /></button>
    <button type="button" aria-label="Следующее фото" onClick={() => move(1)}><Arrow /></button>
  </div>;

  return (
    <div className="cp-gallery" role="group" aria-label="Фото работ BI Color">
      <button type="button" className="cp-photo" aria-label="Увеличить фото" onClick={() => dialog.current.showModal()} {...swipe}>
        <img src={`/support-${current.src}.webp`} alt={current.alt} fetchPriority="high"
          srcSet={index === 0 ? "/support-lettering-small.webp 680w, /support-lettering.webp 1360w" : undefined}
          sizes="(max-width: 780px) 92vw, 54vw" style={{ objectPosition: current.position }} />
        <span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 4h6v6m0-6-6 6M4 14v6h6m-6 0 6-6" /></svg></span>
      </button>
      <div className="cp-thumbs">
        {photos.map((photo, i) => (
          <button type="button" key={photo.src} aria-label={photo.label} aria-pressed={index === i} onClick={() => setIndex(i)}>
            <img src={`/support-${i === 0 ? "lettering-small" : photo.src}.webp`} alt="" loading="lazy" style={{ objectPosition: photo.position }} />
          </button>
        ))}
      </div>
      {controls}
      <dialog ref={dialog} className="cp-viewer" aria-label="Фото во весь экран"
        onKeyDown={e => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        <button type="button" className="cp-close" aria-label="Закрыть фото" onClick={() => dialog.current.close()}>×</button>
        <img src={`/support-${current.src}.webp`} alt={current.alt} loading="lazy" {...swipe} />
        {controls}
      </dialog>
    </div>
  );
}

export default function PokraskaSupportov() {
  return (
    <div className="cp">
      <Helmet>
        <title>{meta.title}</title>
        <meta name="description" content={meta.description} />
        <link rel="canonical" href={meta.canonical} />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta property="og:url" content={meta.canonical} />
        <meta property="og:image" content={meta.image} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org", "@type": "Service",
          name: "Покраска тормозных суппортов с надписью", url: meta.canonical, image: meta.image,
          provider: { "@type": "AutoRepair", name: "BI Color", url: "https://bi-color.ru" },
          areaServed: "Москва и Московская область",
          offers: { "@type": "Offer", priceSpecification: { "@type": "PriceSpecification", minPrice: singleCaliper, priceCurrency: "RUB" } },
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
        })}</script>
      </Helmet>
      <SiteHeader bookingHref={booking} />
      <main>
        <section className="cp-hero">
          <div className="cp-title">
            <p className="cp-kicker">Москва · Внуково</p>
            <h1>Покраска <br />суппортов <br /><em>с надписью</em></h1>
          </div>
          <Gallery />
          <div className="cp-intro">
            <p>Выберите цвет и любую надпись. Подберём шрифт и размер букв под форму тормозного суппорта.</p>
            <p className="cp-price"><strong>{from(singleCaliper)}</strong> за суппорт</p>
            <p style={{fontSize: 16, marginTop: 6}}>Пара — {rub(fixed.caliper_front)} · Комплект — {rub(fixed.caliper_set)}<br /><Link to="/tseny#supporty" style={{color: "inherit"}}>Снятие и ремкомплекты</Link></p>
            <div className="cp-actions">
              <Link className="cp-primary" to={booking}>Узнать стоимость <Arrow /></Link>
              <a href={phone}>Позвонить</a>
            </div>
          </div>
        </section>
        <section className="cp-process">
          <p className="cp-kicker">В мастерской BI Color</p>
          <h2>От чистого металла до установки</h2>
          <div className="cp-steps">
            {steps.map(({ src, alt, title, text }, i) => (
              <figure key={src}>
                <img src={`/support-${src}.webp`} alt={alt} loading="lazy" />
                <figcaption><h3><span>0{i + 1}</span>{title}</h3><p>{text}</p></figcaption>
              </figure>
            ))}
          </div>
        </section>
        <section className="cp-faq">
          <div><p className="cp-kicker">Перед записью</p><h2>Частые вопросы</h2>
            <Link to="/blog/pokraska-supportov">Подробнее о покраске <Arrow /></Link>
          </div>
          <div>
            {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>
        <section className="cp-contact">
          <div><h2>Что напишем на ваших суппортах?</h2>
            <p>Пришлите фото суппорта и текст в Telegram или оставьте заявку. Мастер подскажет, как разместить надпись, и рассчитает стоимость.</p>
          </div>
          <div className="cp-actions">
            <a className="cp-primary" href="https://t.me/+79652130999" target="_blank" rel="noopener noreferrer">Написать в Telegram <Arrow /></a>
            <Link to={booking}>Оставить заявку</Link>
          </div>
        </section>
      </main>
      <footer>
        <Link to="/"><Logo /></Link>
        <div>Москва, пос. Внуково, Центральная ул., 18с2<br />Ежедневно с 10:00 до 19:00</div>
        <nav><Link to="/pokraska-diskov-moskva">Покраска дисков</Link><Link to="/almaznaya-prochka-diskov">Алмазная проточка</Link><Link to="/remont-diskov-moskva">Ремонт дисков</Link></nav>
        <div><a href={phone}>+7 (925) 110-10-52</a><br /><Link to="/tseny">Цены на услуги</Link></div>
      </footer>
    </div>
  );
}
