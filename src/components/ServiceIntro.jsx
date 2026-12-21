import { useState } from "react";
import { Link } from "react-router-dom";
import { paintQuote, rub } from "../lib/prices";
import { contactLinks } from "../lib/contactLinks";
import "./service-intro.css";

const example = paintQuote("R17", "paint", 4, "Алюмохром");

function NissanPhotos() {
  const [before, setBefore] = useState(false);
  return (
    <figure className="intro-example">
      <div className="example-photos">
        <img src="/work-nissan-after.webp" fetchPriority="high"
          alt="Диск Nissan R17 после покраски в алюмохром" aria-hidden={before} />
        <img src="/work-nissan-before.webp" fetchPriority="low"
          alt="Потускневший диск Nissan R17 до покраски" aria-hidden={!before} />
        <div className="example-switch" role="group" aria-label="Фото диска Nissan">
          <button type="button" aria-pressed={before} onClick={() => setBefore(true)}>До</button>
          <button type="button" aria-pressed={!before} onClick={() => setBefore(false)}>После</button>
        </div>
      </div>
      <figcaption>
        <b>Nissan · 4 диска R17 · Алюмохром</b>
        <Link to="/blog/pokraska-diskov-nissan">Как мы сделали комплект за день →</Link>
      </figcaption>
    </figure>
  );
}

function EntryHeading({ h1, h1Accent }) {
  return (
    <div className="entry-heading">
      <p className="entry-eyebrow"><Link to="/">BI Color</Link> / Внуково</p>
      <h1>{h1} <span className="sp-grad">{h1Accent.replace("в Москве", "в\u00a0Москве")}</span></h1>
    </div>
  );
}

export function PaintIntro({ h1, h1Accent, price }) {
  return (
    <section className="service-entry paint-entry">
      <EntryHeading h1={h1} h1Accent={h1Accent} />
      <NissanPhotos />
      <div className="entry-actions">
        <p className="entry-price">{price} <small>R13–R16 · стандартный RAL</small></p>
        <p>Обычно красим за 1–2 рабочих дня. Гарантия на порошковое покрытие — 4 года. На жидкую краску, включая алюмохром, она не распространяется.</p>
        <Link className="sp-btn sp-btn-grad" to="/?service=paint#prices">Рассчитать стоимость</Link>
        <Link className="example-quote" to="/?service=paint&example=nissan#prices">
          Как на фото · {rub(example.total)} за 4 диска →
        </Link>
      </div>
    </section>
  );
}

function PhotoGuide({ detail = false }) {
  return (
    <svg viewBox="0 0 144 96" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path opacity=".46" d="M6 20V7h15m102 0h15v13M6 76v13h15m102 0h15V76" />
      {detail ? <>
        <path d="M14 68Q46 12 128 23M19 77Q52 22 130 33M48 77Q65 55 80 49l6 31m12 0 1-35q15-3 30-2" />
        <path d="M55 32l7-9 4 5 6-7 3 4 9-4" stroke="#ff8c45" strokeWidth="4" />
        <circle cx="70" cy="27" r="25" stroke="#ff8c45" strokeDasharray="4 5" />
      </> : <>
        <circle cx="72" cy="48" r="40" />
        <circle cx="72" cy="48" r="34" />
        <circle cx="72" cy="48" r="9" />
        {[0,72,144,216,288].map(a => <path key={a} transform={`rotate(${a} 72 48)`} d="M68 39L65 15m11 24 3-24" />)}
        <path d="M63 9l6-3 5 3 5-2" stroke="#ff8c45" strokeWidth="4" />
      </>}
    </svg>
  );
}

export function RepairIntro({ h1, h1Accent, price, booking }) {
  return (
    <section className="service-entry repair-entry">
      <EntryHeading h1={h1} h1Accent={h1Accent} />
      <div className="repair-guide">
        <h2>Покажите повреждение мастеру</h2>
        <p>Пришлите два фото и напишите размер диска, например R17.</p>
        <div className="repair-shots">
          <figure><PhotoGuide /><figcaption>Диск целиком</figcaption></figure>
          <figure><PhotoGuide detail /><figcaption>Дефект крупно</figcaption></figure>
        </div>
        <div className="repair-links">
          <a className="sp-btn sp-btn-grad" href={contactLinks.max} target="_blank" rel="noopener noreferrer">Фото в MAX</a>
          <a className="sp-btn sp-btn-outline" href={contactLinks.telegram} target="_blank" rel="noopener noreferrer">В Telegram</a>
        </div>
        <small>По фото дадим предварительную оценку. Возможность ремонта и итоговую цену подтвердим после осмотра.</small>
      </div>
      <div className="entry-actions">
        <p className="entry-price">{price} <small>Правка R13–R14</small></p>
        <p>Проверим геометрию диска и подскажем, что можно сделать с вмятиной, трещиной или следами от бордюра.</p>
        <Link className="example-quote" to={booking}>Записаться на бесплатную диагностику →</Link>
      </div>
    </section>
  );
}
