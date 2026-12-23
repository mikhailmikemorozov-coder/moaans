import { Link } from "react-router-dom";
import { vnukovo } from "../lib/vnukovo";
import "./VnukovoBanner.css";

export function FlightMark() {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21.8 2.2c-1-1-3 .1-4.3 1.4l-4.3 4.3L3 5.4 1.2 7.2l8.4 4.4-4.4 5-3.1-.5L1 17.2l3.8 2 2 3.8 1.1-1.1-.5-3.1 5-4.4 4.4 8.4 1.8-1.8-2.5-10.2 4.3-4.3c1.3-1.3 2.4-3.3 1.4-4.3Z"/>
    </svg>
  );
}

export default function VnukovoBanner() {
  return (
    <Link className="vko-banner" to={vnukovo.path}>
      <span className="vko-stub" aria-hidden="true"><FlightMark />VKO</span>
      <span className="vko-message">
        <strong>Улетаете из Внуково?</strong>
        <span>Покрасим диски, пока вы в отпуске. При заказе покраски стоянка <b>бесплатна</b> на согласованный срок. До терминала А меньше 2&nbsp;км пешком.</span>
      </span>
      <span className="vko-go">Сравнить расходы <span aria-hidden="true">→</span></span>
    </Link>
  );
}
