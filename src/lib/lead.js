// Only the current form keeps the draft. Nothing personal is persisted in storage.
export function requestFor(data, previous) {
  const content = JSON.stringify(data);
  if (previous?.content === content) return previous;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const id = Array.from(bytes, n => n.toString(16).padStart(2, "0")).join("");
  return { content, id };
}

export function reachGoal(goal) {
  try { window.ym?.(109118479, "reachGoal", goal); } catch { /* Analytics may be blocked. */ }
}

export function contactGoal(href) {
  if (href.startsWith("tel:")) return "phone_click";
  if (/^https:\/\/(?:t\.me|max\.ru|wa\.me)\//i.test(href)) return "messenger_click";
  return null;
}

// The backup mail request is opaque. Only a positive CRM reply confirms delivery.
export async function deliverLead({ data, requestId, website, captcha, send, copy, onConfirmed }) {
  if (website?.trim()) return { ok: false, error: "invalid" };
  const result = await send({ ...data, request_id: requestId, website: "", captcha });
  if (result?.ok !== true || typeof result.receipt !== "string" || !/^[0-9a-f]{15}$/.test(result.receipt)) {
    return { ok: false, error: result?.error || "server" };
  }
  // The CRM has already saved the lead. Neither analytics nor mail can change its status.
  try { onConfirmed(); } catch { /* Analytics may be blocked. */ }
  Promise.resolve().then(() => copy(data)).catch(() => {});
  return { ok: true, receipt: result.receipt };
}

export const leadErrors = {
  rate: "Слишком много попыток. Повторите через 10 минут.",
  captcha: "Пройдите проверку и отправьте заявку ещё раз.",
  phone: "Проверьте номер телефона.",
  name: "Проверьте имя.",
  disabled: "Форма временно недоступна.",
  invalid: "Не удалось подтвердить отправку. Проверьте автозаполнение браузера.",
  conflict: "Не удалось подтвердить изменения. Уточните у мастера, какая заявка поступила.",
  network: "Нет подтверждения от мастерской. Проверьте связь или позвоните, чтобы уточнить, дошла ли заявка.",
};
