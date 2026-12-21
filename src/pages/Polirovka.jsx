import * as prices from "../lib/prices";
import ServicePage from "./ServicePage";

export default function Polirovka() {
  return (
    <ServicePage
      meta={{
        title: "Полировка кузова автомобиля в Москве — BI Color | Внуково",
        description: "Полировка кузова: устранение царапин, свилей и потёртостей. Машинная и ручная полировка, защитный состав. Москва, пос. Внуково, ежедневно 10:00–19:00.",
        keywords: "полировка кузова москва, полировка автомобиля москва, устранение царапин полировкой, машинная полировка кузова, полировка авто внуково",
        path: "/polirovka-kuzova-moskva",
        ogImage: "/polish-after.webp",
      }}
      color="#ffd700"
      h1="Полировка"
      h1Accent="кузова автомобиля"
      intro="Убираем царапины, свили и потёртости — кузов снова как зеркало. Машинная полировка абразивными составами, финиш — защитный полироль. Работаем в закрытом боксе."
      price="по запросу"
      benefits={[
        {
          icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="24" height="24"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>,
          title: "Устранение царапин и свилей",
          desc: "Машинная полировка абразивными составами удаляет поверхностные царапины, голограммы и свили. После обработки лак выглядит новым — независимо от возраста машины.",
        },
        {
          icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="24" height="24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
          title: "Защитное покрытие",
          desc: "После полировки наносим защитный состав — он создаёт барьер от загрязнений, мелких царапин и ультрафиолета. Кузов дольше остаётся чистым и блестящим.",
        },
        {
          icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="24" height="24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
          title: "Закрытый бокс",
          desc: "Полировка требует идеальных условий. Работаем в закрытом боксе без пыли и прямого солнца — только так можно добиться результата без голограмм.",
        },
        {
          icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="24" height="24"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>,
          title: "Предварительная мойка",
          desc: "Перед полировкой обязательна тщательная мойка кузова — иначе абразив вотрёт грязь в лак. Моем сами, входит в стоимость.",
        },
      ]}
      faqItems={[
        {
          q: "Какие царапины убирает полировка?",
          a: "Полировка устраняет царапины в слое лака — те, что не достали до краски. Проверяется просто: если царапину не чувствует ноготь, она полируется. Более глубокие повреждения требуют подкраски.",
        },
        {
          q: "Что такое свили и голограммы?",
          a: "Свили — мелкие круговые царапины от щётки мойки или жёсткой губки. Голограммы — световые разводы после неправильной полировки. Оба дефекта убираются машинной полировкой правильными абразивами.",
        },
        {
          q: "Нужна ли полировка новой машине?",
          a: "Часто да. Дилерская подготовка оставляет голограммы и свили. Полировка новой машины сразу после покупки — распространённая практика.",
        },
        {
          q: "Как часто делать полировку?",
          a: "Абразивная полировка снимает тонкий слой лака, поэтому злоупотреблять не стоит. Раз в 1–2 года для поддержания вида — оптимально. Между полировками защитный состав продлевает эффект.",
        },
      ]}
      gallery={[
        {
          src: "/polish-before-1.webp",
          alt: "Кузов до полировки — царапины и свили на чёрном лаке",
          caption: "До — множество царапин и свилей на чёрном лаке",
        },
        {
          src: "/polish-after.webp",
          alt: "Кузов после полировки — зеркальный чёрный лак",
          caption: "После — зеркальная поверхность, ни одной царапины",
        },
        {
          src: "/polish-hand-1.webp",
          alt: "Полировка кузова вручную в боксе — мастер с микрофиброй",
          caption: "Ручная обработка после машинной полировки",
        },
        {
          src: "/polish-wash-1.webp",
          alt: "Мойка автомобиля перед полировкой высоким давлением",
          caption: "Обязательная мойка перед работой",
        },
      ]}
      relatedServices={[
        {
          icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/><path d="M20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
          title: "Покраска дисков",
          desc: "Порошковая покраска в любой цвет RAL. Гарантия на порошковое покрытие 4 года.",
          price: prices.from(prices.minimum.paint),
          color: "#ff6b00",
          href: "/pokraska-diskov-moskva",
        },
        {
          icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>,
          title: "Ремонт дисков",
          desc: "Правка геометрии, сварка TIG, технология Димет.",
          price: prices.from(prices.minimum.repair),
          color: "#ff0080",
          href: "/remont-diskov-moskva",
        },
        {
          icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="32" height="32"><path d="M6 3h12l3.3 5-9.3 13-9.3-13z"/><line x1="3" y1="8" x2="21" y2="8"/><path d="M6 3l6 5 6-5"/></svg>,
          title: "Алмазная проточка",
          desc: "Восстанавливаем заводской блеск дисков на станке с ЧПУ.",
          price: prices.from(prices.fixed.lathe),
          color: "#00d4ff",
          href: "/almaznaya-prochka-diskov",
        },
      ]}
    />
  );
}
