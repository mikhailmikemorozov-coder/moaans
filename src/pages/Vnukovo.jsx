import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader";
import { Logo } from "../components/Logo";
import { FlightMark } from "../components/VnukovoBanner";
import { rub, sizes } from "../lib/prices";
import { compareTrip, parkingExample, sampleTrip, tripBookingHref, vnukovo } from "../lib/vnukovo";
import "./Vnukovo.css";

function Ticket() {
  return (
    <div className="vko-ticket">
      <img src="/pokraska-6.webp" alt="Диски после покраски в золотистый цвет в мастерской BI Color" width="1118" height="1400" fetchPriority="high" />
      <div className="vko-stamp" aria-hidden="true"><FlightMark /> VKO</div>
      <div className="vko-ticket-end">
        <div>Стоянка в BI Color<small>При заказе покраски дисков</small></div>
        <strong>0 ₽</strong>
        <span aria-hidden="true" />
      </div>
    </div>
  );
}

function Comparison({ result, travel }) {
  if (!result) return <p>Укажите число суток от 1 до 999 и расходы в целых рублях до 999 999 ₽.</p>;
  const { trip, parking, difference } = result;
  return (
    <>
      {travel !== "" && <div>Работы и дорога <strong>{rub(trip)}</strong></div>}
      <div>Только стоянка у аэропорта <strong>{rub(parking)}</strong></div>
      <p>
        {difference === 0 ? "Расходы одинаковые" : <>
          С покраской на <strong>{rub(Math.abs(difference))}</strong> {difference > 0 ? "дороже" : "дешевле"}
        </>}
      </p>
      <small>{travel === "" ? "Без учёта дороги до терминала и обратно." : "С учётом дороги в обе стороны."} Разница в расходах не меняет цену работ.</small>
    </>
  );
}

function TripCalculator({ values, onChange, bookingHref }) {
  const { size, days, rate, travel } = values;
  const { quote, comparison } = compareTrip(values);
  const change = event => onChange({ ...values, [event.target.name]: event.target.value });
  return (
    <section id="compare" className="vko-section">
      <div className="vko-label">Калькулятор</div>
      <h2>Сравните со стоимостью стоянки</h2>
      <p>Деньги, которые вы бы потратили на парковку, могут покрыть всю покраску. Проверьте на своих датах и тарифе.</p>
      <div className="vko-calc">
        <div className="vko-inputs">
          <label>Размер дисков
            <select name="size" value={size} onChange={change}>
              {sizes.map(s => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Суток стоянки
            <input type="number" inputMode="numeric" min="1" max="999" name="days" value={days} required onChange={change} />
          </label>
          <label>Стоянка у аэропорта, ₽ за сутки
            <input type="number" inputMode="numeric" name="rate" min="0" max="999999" value={rate} required onChange={change} />
          </label>
          <small>Для примера взяли <a href={parkingExample.url} target="_blank" rel="noopener noreferrer">тариф «Автопарка» с 21.12.2026</a> на 1-й Рейсовой. Укажите цену вашей стоянки и число оплачиваемых суток.</small>
          <label>От мастерской до терминала и обратно, ₽
            <input type="number" inputMode="numeric" name="travel" min="0" max="999999" value={travel} onChange={change} placeholder="Добавьте расходы на дорогу" />
          </label>
        </div>
        <div className="vko-bill">
          <div>Покраска 4 дисков {size} <b>{rub(quote.base)}</b></div>
          <div>Шиномонтаж с балансировкой <b>{rub(quote.tyre.price)}</b></div>
          <div>Стоянка в BI Color <b>0 ₽</b></div>
          <div className="vko-total">Работы в BI Color <strong>{rub(quote.total)}</strong></div>
          <div className="vko-result" role="status" aria-atomic="true">
            <Comparison result={comparison} travel={travel} />
          </div>
          <Link className="vko-button" to={bookingHref}>Уточнить наличие мест <span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <small className="vko-note">Предварительная цена для легкового автомобиля с обычными шинами. Покраска в стандартный цвет RAL. Для рамных внедорожников, низкого профиля и RunFlat тариф другой. Ремонт и особые цвета согласуем отдельно. <Link to="/tseny">Все цены</Link></small>
    </section>
  );
}

export default function Vnukovo() {
  const [trip, setTrip] = useState(null);
  const values = trip ?? sampleTrip;
  const bookingHref = tripBookingHref(trip?.size, trip?.days);
  return (
    <div className="vko">
      <Helmet>
        <title>{vnukovo.title}</title>
        <meta name="description" content={vnukovo.description} />
        <link rel="canonical" href={vnukovo.canonical} />
        <meta property="og:url" content={vnukovo.canonical} />
        <meta property="og:title" content={vnukovo.title} />
        <meta property="og:description" content={vnukovo.description} />
        <meta property="og:image" content={vnukovo.image} />
        <meta property="og:type" content="website" />
      </Helmet>
      <SiteHeader bookingHref={bookingHref} />
      <main className="vko-wrap">
        <section className="vko-hero">
          <div>
            <div className="vko-label"><FlightMark /> Улетаете из Внуково?</div>
            <h1>Вы — в отпуск.<br/><span>Диски —<br/>в покраску.</span></h1>
            <p>Привезите машину в BI Color перед вылетом. Пока вы отдыхаете, мы покрасим диски. <b>Стоянка на территории мастерской бесплатна</b> на согласованный срок.</p>
            <a className="vko-walk" href="https://yandex.ru/maps/213/moscow/?mode=routes&rtext=55.618515,37.274933~55.605058,37.286293&rtt=pd&ruri=ymapsbm1%3A%2F%2Forg%3Foid%3D229939060915~ymapsbm1%3A%2F%2Forg%3Foid%3D1069515206" target="_blank" rel="noopener noreferrer">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.8" />
              </svg>
              <span>До терминала А меньше 2&nbsp;км пешком&nbsp;↗</span>
            </a>
            <div className="vko-actions">
              <a className="vko-button" href="#compare">Сравнить расходы <span aria-hidden="true">↓</span></a>
              <a href="#terms">Условия</a>
            </div>
          </div>
          <Ticket />
        </section>
        <TripCalculator values={values} onChange={setTrip} bookingHref={tripBookingHref(values.size, values.days)} />
        <section className="vko-section" id="terms">
          <div className="vko-label">Условия предложения</div>
          <h2>Как оставить машину</h2>
          <ol className="vko-steps">
            <li><h3>До поездки</h3>Укажите в заявке модель авто, даты и время приёма и выдачи. Проверим, есть ли место и успеем ли закончить работы. Дождитесь подтверждения от мастера.</li>
            <li><h3>Перед вылетом</h3>Привезите машину в мастерскую. После осмотра согласуем цвет и цену. Стоянка бесплатна при заказе покраски дисков. Заложите время на дорогу до терминала.</li>
            <li><h3>По возвращении</h3>Заберите машину с обновлёнными дисками в согласованное время. Если рейс перенесли, позвоните нам, чтобы уточнить новую дату выдачи.</li>
          </ol>
          <div className="vko-contact">
            <div>
              <h3>Мастерская BI Color</h3>
              <a href="https://yandex.ru/maps/org/beautiful_iron/229939060915/" target="_blank" rel="noopener noreferrer">Москва, пос. Внуково, Центральная ул., 18с2 ↗</a>
              <p>Ежедневно с 10:00 до 19:00</p>
            </div>
            <div>
              <Link className="vko-button" to={bookingHref}>Согласовать даты <span aria-hidden="true">→</span></Link>
              <a href="tel:+79251101052">+7 (925) 110-10-52</a>
            </div>
          </div>
        </section>
      </main>
      <footer className="vko-wrap"><Link to="/"><Logo /></Link><Link to="/#promos">Все акции →</Link></footer>
    </div>
  );
}
