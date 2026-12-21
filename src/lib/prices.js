// Только публичные тарифы BI Color. Сверено с CRM 21.12.2026.
// Суммы в рублях за один диск. Архивную доплату graphite не суммируем с liquid.
export const diskPrices = {
  R13: { paint: 2750, paintLathe: 5250, repair: 1300 },
  R14: { paint: 2750, paintLathe: 5250, repair: 1300 },
  R15: { paint: 2750, paintLathe: 5250, repair: 1400 },
  R16: { paint: 2750, paintLathe: 5250, repair: 1600 },
  R17: { paint: 3500, paintLathe: 5750, repair: 2000 },
  R18: { paint: 3750, paintLathe: 5750, repair: 2100 },
  R19: { paint: 4000, paintLathe: 6250, repair: 2400 },
  R20: { paint: 4250, paintLathe: 6750, repair: 2700 },
  R21: { paint: 4750, paintLathe: 7750, repair: 3300 },
  R22: { paint: 4750, paintLathe: 7750, repair: 3800 },
};

export const fixed = {
  lathe: 5000,
  weld: 1000,
  polish: 800,
  anticor: 600,
  custom: 4000,
  curb: 250,
  caliper_front: 5000,
  caliper_rear: 5000,
  caliper_set: 10000,
  caliper_remove: 10000,
  caliper_kit: 1500,
};
export const liquid = {
  perDisk: 500,
  colors: ["Алюмохром", "Алюмохром светлый", "Тёмный графит", "Светлый графит", "Титан"],
};
export const standardColor = "Стандартный RAL";
export const colors = [standardColor, ...liquid.colors];
export const rub = n => n.toLocaleString("ru-RU").replaceAll("\u00a0", " ") + " ₽";
export const from = n => "от " + rub(n);
export const sizes = Object.keys(diskPrices);

export function diskGroups(service) {
  const groups = [];
  for (const size of sizes) {
    const price = diskPrices[size][service];
    const prev = groups.at(-1);
    if (prev?.price === price) prev.label = prev.first + "–" + size;
    else groups.push({ first: size, label: size, price });
  }
  return groups;
}

export const expressPct = 50;
export function paintQuote(size, service, count, color, express = false) {
  if (!sizes.includes(size) || !["paint", "paintLathe"].includes(service) ||
      !Number.isInteger(count) || count < 1 || count > 4 || !colors.includes(color)) {
    throw new RangeError("Проверьте параметры расчёта");
  }
  const base = diskPrices[size][service] * count;
  const extra = color === standardColor ? 0 : count * liquid.perDisk;
  const rush = express ? Math.round((base + extra) * expressPct / 100) : 0;
  return { size, service, count, color, base, extra, rush, total: base + extra + rush };
}

// Снятие и установка, шиномонтаж, балансировка. За колесо на автомобиле.
export const tyreRates = {
  cat1: {
    R13: [200, 250, 250],
    R14: [225, 250, 250],
    R15: [225, 275, 275],
    R16: [250, 275, 275],
    R17: [275, 300, 300],
    R18: [290, 330, 330],
    R19: [305, 385, 385],
    R20: [355, 425, 470],
    R21: [385, 495, 495],
    R22: [450, 525, 525],
  },
  cat3: {
    R16: [300, 350, 350],
    R17: [350, 400, 400],
    R18: [400, 450, 450],
    R19: [450, 500, 500],
    R20: [500, 550, 550],
    R21: [550, 600, 600],
    R22: [600, 650, 650],
  },
};
export const tyreExtras = { lowProfilePct: 50, tpms: 150, valve: 100 };
export const wheelTotal = row => row[0] + row[1] + row[2];
export const tyreTable = category => Object.entries(tyreRates[category]).map(([size, row]) =>
  [size, ...[...row, wheelTotal(row), wheelTotal(row) * 4].map(rub)]
);
export const tyreCalc = (category, label) => ({
  label, sizes: Object.keys(tyreRates[category]),
  prices: Object.values(tyreRates[category]).map(wheelTotal),
  defaultSize: Object.keys(tyreRates[category]).indexOf("R18"),
});

// Для разовой окраски одного суппорта действует отдельное предложение сайта.
export const singleCaliper = 2000;
export const caliperRows = [
  ["Один суппорт", from(singleCaliper)],
  ["Передняя пара", rub(fixed.caliper_front)],
  ["Задняя пара", rub(fixed.caliper_rear)],
  ["Комплект из четырёх", rub(fixed.caliper_set)],
  ["Снятие, разборка и сборка на машине", rub(fixed.caliper_remove)],
  ["Ремкомплект суппорта", rub(fixed.caliper_kit)],
];

export const minimum = {
  paint: Math.min(...sizes.map(size => diskPrices[size].paint)),
  paintLathe: Math.min(...sizes.map(size => diskPrices[size].paintLathe)),
  repair: Math.min(...sizes.map(size => diskPrices[size].repair)),
  tyre: Math.min(...Object.values(tyreRates.cat1).map(wheelTotal)),
};
