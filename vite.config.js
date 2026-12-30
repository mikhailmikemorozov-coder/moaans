import { fixed, minimum, from, rub } from './src/lib/prices.js'
import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nightStory } from './src/lib/nightStory.js'
import { probeStory } from './src/lib/probeStory.js'
import { spokesStory } from './src/lib/spokesStory.js'
import { rimStory } from './src/lib/rimStory.js'
import { yellowStory } from './src/lib/yellowStory.js'
import { vnukovo } from './src/lib/vnukovo.js'
import { caliperMeta } from './src/lib/caliperMeta.js'
import { mkdirSync, readFileSync, writeFileSync } from 'fs'

const routeMeta = {
  [vnukovo.path.slice(1)]: vnukovo,
  'shinomontazh-moskva': {
    title: 'Шиномонтаж в Москве — балансировка, монтаж шин | BI Color',
    description: 'Шиномонтаж и балансировка в Москве: легковые ' + from(minimum.tyre) + '/колесо, джипы, рамные авто. Без записи, ежедневно 10:00–19:00. Внуково, Центральная ул. 18с2.',
    canonical: 'https://bi-color.ru/shinomontazh-moskva',
  },
  'pokraska-diskov-moskva': {
    title: 'Покраска дисков в Москве — порошковая покраска литых дисков | BI Color',
    description: 'Порошковая покраска литых дисков в Москве. Любой цвет RAL, трёхслойное покрытие, гарантия на порошковое покрытие 4 года. Цена ' + from(minimum.paint) + ' за диск. Сервис BI Color, Внуково.',
    canonical: 'https://bi-color.ru/pokraska-diskov-moskva',
  },
  'almaznaya-prochka-diskov': {
    title: 'Алмазная проточка дисков в Москве — diamond cut | BI Color',
    description: 'Алмазная проточка (diamond cut) литых дисков на станке с ЧПУ. Восстанавливаем заводской блеск. Проточка ' + rub(fixed.lathe) + ' за диск, с покраской ' + from(minimum.paintLathe) + '. Москва, Внуково.',
    canonical: 'https://bi-color.ru/almaznaya-prochka-diskov',
  },
  'remont-diskov-moskva': {
    title: 'Реставрация и ремонт дисков в Москве — правка, сварка, восстановление | BI Color',
    description: 'Реставрация и ремонт литых дисков в Москве: правка геометрии, аргонная сварка TIG, технология Димет. Правка ' + from(minimum.repair) + ' за диск. Сервис BI Color, Внуково.',
    canonical: 'https://bi-color.ru/remont-diskov-moskva',
  },
  'pokraska-supportov-moskva': caliperMeta,
  'tseny': {
    title: 'Цены на покраску и ремонт дисков в Москве | BI Color',
    description: 'Цены на покраску дисков, алмазную проточку, ремонт и восстановление, покраску суппортов в Москве. BI Color, Внуково. +7 (925) 110-10-52.',
    canonical: 'https://bi-color.ru/tseny',
  },
  [probeStory.path.slice(1)]: probeStory,
  [spokesStory.path.slice(1)]: spokesStory,
  [rimStory.path.slice(1)]: rimStory,
  [yellowStory.path.slice(1)]: yellowStory,
  [nightStory.path.slice(1)]: nightStory,
  'blog': {
    title: 'Блог о дисках — советы по покраске и ремонту | BI Color',
    description: 'Статьи об алмазной проточке, покраске и восстановлении дисков. Советы от мастеров BI Color в Москве.',
    canonical: 'https://bi-color.ru/blog',
  },
  'blog/almaznaya-prochka-diskov-chto-eto': {
    title: 'Алмазная проточка дисков: что это и как работает | BI Color',
    description: 'Алмазная проточка литых дисков — как работает технология diamond cut, чем отличается от полировки, когда стоит делать и сколько это стоит в Москве. Ответы от мастеров BI Color.',
    canonical: 'https://bi-color.ru/blog/almaznaya-prochka-diskov-chto-eto',
  },
  'blog/pokraska-diskov-v-chernyy': {
    title: 'Покраска дисков в чёрный: матовый, глянец или антрацит | BI Color',
    description: 'Как выбрать между матовым чёрным, глянцем и антрацитом для дисков. Разбираем варианты, стойкость покрытий и цены на покраску дисков в чёрный в Москве.',
    canonical: 'https://bi-color.ru/blog/pokraska-diskov-v-chernyy',
  },
  'blog/pokraska-diskov-nissan': {
    title: 'Покраска дисков Nissan: до и после — кейс BI Color',
    description: 'Реальный кейс: покраска четырёх дисков Nissan R17 в алюмохром. Фото до и после, видео результата. Сервис BI Color, Москва, Внуково.',
    canonical: 'https://bi-color.ru/blog/pokraska-diskov-nissan',
  },
  'blog/almaznaya-prochka-video-protsessa': {
    title: 'Алмазная проточка дисков: видео процесса и результат | BI Color',
    description: 'Смотри как проходит алмазная проточка литых дисков на станке с ЧПУ — видео процесса от сервиса BI Color. Реальный результат diamond cut на многоспицевых дисках.',
    canonical: 'https://bi-color.ru/blog/almaznaya-prochka-video-protsessa',
  },
  'blog/pokraska-supportov': {
    title: 'Покраска суппортов: зачем, как и сколько стоит | BI Color',
    description: 'Зачем красят тормозные суппорты, как выглядит процесс и что даёт термостойкая краска до 300°C. Разбор от мастеров BI Color в Москве.',
    canonical: 'https://bi-color.ru/blog/pokraska-supportov',
  },
  'blog/remont-litogo-diska-tsena': {
    title: 'Ремонт литого диска: цены и технологии | BI Color',
    description: 'Цены на ремонт литых дисков в Москве — правка, сварка, Димет. Разбираем что влияет на стоимость, когда диск восстановим, а когда нет. Сервис BI Color, Внуково.',
    canonical: 'https://bi-color.ru/blog/remont-litogo-diska-tsena',
  },
  'kastomnyy-dizayn-diskov': {
    title: 'Кастомный дизайн дисков в Москве — двухтоновая покраска | BI Color',
    description: 'Двухцветная покраска дисков ' + from(fixed.custom) + ' за диск в Москве, Внуково. Срок на комплект 3–5 рабочих дней. Примеры работ BI Color.',
    canonical: 'https://bi-color.ru/kastomnyy-dizayn-diskov',
  },
  'blog/kastomnyy-dizayn-diskov': {
    title: 'Кастомный дизайн дисков: чёрный + алюмохром — кейс BI Color',
    description: 'Реальный кейс: двухтоновая покраска дисков — порошковый грунт, алюмохром жидкарь, маскировка, чёрный жидкарь, порошковый лак. Фото до и после, видео результата.',
    canonical: 'https://bi-color.ru/blog/kastomnyy-dizayn-diskov',
  },
  'polirovka-kuzova-moskva': {
    title: 'Полировка кузова автомобиля в Москве | BI Color',
    description: 'Полировка кузова в Москве: машинная полировка, устранение царапин и свилей, защитный состав. Сервис BI Color, Внуково.',
    canonical: 'https://bi-color.ru/polirovka-kuzova-moskva',
  },
  'himchistka-avtomobilya-moskva': {
    title: 'Химчистка автомобиля в Москве | BI Color',
    description: 'Профессиональная химчистка салона и кузова автомобиля в Москве. Удаление пятен, запахов, восстановление пластика. Сервис BI Color, Внуково.',
    canonical: 'https://bi-color.ru/himchistka-avtomobilya-moskva',
  },
  'blog/polirovka-kuzova-honda-crz': {
    title: 'Полировка кузова Honda CR-Z: до и после | BI Color',
    description: 'Реальный кейс: полировка чёрного кузова Honda CR-Z — устранение царапин, свилей и потёртостей. Фото процесса, до и после. BI Color, Москва.',
    canonical: 'https://bi-color.ru/blog/polirovka-kuzova-honda-crz',
  },
  'blog/kastomnyy-dizayn-grafit-chernyy': {
    title: 'Кастомный дизайн дисков: покраска + алмазная проточка — BI Color',
    description: 'Трёхслойная порошковая покраска разными цветами и алмазная проточка на станке с ЧПУ. Графитовые спицы и чёрный мат. Пять фото готового комплекта. BI Color, Москва.',
    canonical: 'https://bi-color.ru/blog/kastomnyy-dizayn-grafit-chernyy',
  },
}

function injectMeta(html, meta) {
  let result = html
  result = result.replace(
    /<title>[^<]*<\/title>/,
    `<title>${meta.title}</title>`
  )
  result = result.replace(
    /<meta name="description" content="[^"]*"/,
    `<meta name="description" content="${meta.description}"`
  )
  result = result.replace(
    /<link rel="canonical" href="[^"]*"/,
    `<link rel="canonical" href="${meta.canonical}"`
  )
  result = result.replace(
    /<meta property="og:url" content="[^"]*"/,
    `<meta property="og:url" content="${meta.canonical}"`
  )
  result = result.replace(
    /<meta property="og:title" content="[^"]*"/,
    `<meta property="og:title" content="${meta.title}"`
  )
  result = result.replace(
    /<meta property="og:description" content="[^"]*"/,
    `<meta property="og:description" content="${meta.description}"`
  )
  if ([nightStory, yellowStory, rimStory, spokesStory, probeStory].includes(meta)) {
    result = result.replace('property="og:type" content="website"', 'property="og:type" content="article"')
  }
  if (meta.image) {
    result = result.replace(
      /<meta property="og:image" content="[^"]*"/,
      `<meta property="og:image" content="${meta.image}"`
    )
  }
  return result
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'generate-spa-routes',
      closeBundle() {
        const baseHtml = readFileSync('dist/index.html', 'utf8')

        // 404.html fallback for Cloudflare Pages
        writeFileSync('dist/404.html', baseHtml)

        // Real HTML file for each route with injected meta tags
        for (const [route, meta] of Object.entries(routeMeta)) {
          mkdirSync(`dist/${route}`, { recursive: true })
          const html = injectMeta(baseHtml, meta)
          writeFileSync(`dist/${route}/index.html`, html)
        }
      },
    },
  ],
  base: process.env.VITE_BASE_PATH ?? '/',
})
