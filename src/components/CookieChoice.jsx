import { useState } from "react";
import { chooseAnalytics, readChoice } from "../lib/analytics";

export function CookieChoice() {
  const [open, setOpen] = useState(() => readChoice() === null);
  const choose = allow => {
    chooseAnalytics(allow);
    setOpen(false);
  };
  if (!open) return null;
  return (
    <aside className="cookie-choice" aria-label="Настройки аналитики">
      <p>Разрешить Яндекс Метрике использовать cookie для анализа посещений?</p>
      <div>
        <button type="button" onClick={() => choose(false)}>Отклонить</button>
        <button type="button" onClick={() => choose(true)}>Принять</button>
      </div>
    </aside>
  );
}
