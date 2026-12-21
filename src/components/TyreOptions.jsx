import { arrivals, tyreExtras } from "../lib/prices";

const help = {
  none: "Только диски без шин. Шиномонтаж не нужен.",
  wheels: "Колёса уже сняты с машины. Снимем шины, после покраски соберём и отбалансируем колёса.",
  car: "Для покраски нужно снять шины. Включим снятие и установку колёс, шиномонтаж и балансировку.",
};

export default function TyreOptions({ value, onChange, disabled }) {
  const update = patch => onChange({ ...value, ...patch });
  return (
    <div className="quote-colors quote-arrival" role="group" aria-label="Как привезёте диски">
      <h3>Как привезёте диски?</h3>
      <div>{Object.entries(arrivals).map(([mode, label]) => (
        <button type="button" key={mode} disabled={disabled} aria-pressed={value.mode === mode}
          onClick={() => update({ mode })}>{label}</button>
      ))}</div>
      <p>{help[value.mode]}</p>
      {value.mode !== "none" && <>
        <label>
          <input type="checkbox" disabled={disabled} checked={value.frame}
            onChange={e => update({ frame: e.target.checked })} />
          Рамный внедорожник
        </label>
        <label>
          <input type="checkbox" disabled={disabled} checked={value.lowProfile}
            onChange={e => update({ lowProfile: e.target.checked })} />
          Низкий профиль или RunFlat
        </label>
        {value.lowProfile && <p>Доплата {tyreExtras.lowProfilePct}% только за монтаж и демонтаж шин.</p>}
      </>}
    </div>
  );
}
