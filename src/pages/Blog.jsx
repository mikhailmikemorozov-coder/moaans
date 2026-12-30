import { fixed, rub } from "../lib/prices";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { nightStory } from "../lib/nightStory";
import { yellowStory } from "../lib/yellowStory";
import { SiteHeader } from "../components/SiteHeader";
import { spokesStory } from "../lib/spokesStory";
import { probeStory } from "../lib/probeStory";
import { rimStory } from "../lib/rimStory";

const POSTS = [
  {
    slug: spokesStory.path.split("/").pop(),
    title: spokesStory.headline,
    excerpt: "На станке крутится блестящая тарелка. Мгновение спустя на её месте пять чёрных лепестков. Переключайте два стоп-кадра и следите за краем диска.",
    date: spokesStory.dateLabel,
    readTime: spokesStory.readTime,
    image: spokesStory.teaser,
    tag: "Из мастерской",
    tagColor: "#ffaa66",
  },
  {
    slug: rimStory.path.split("/").pop(),
    title: rimStory.headline,
    excerpt: "На второй секунде сварки на краю диска появляется маленькая буква V. Откуда она взялась? Ответ нашёлся на фото, снятом четырьмя минутами раньше.",
    date: rimStory.dateLabel,
    readTime: rimStory.readTime,
    image: rimStory.teaser,
    tag: "Из мастерской",
    tagColor: "#ffaa66",
  },
  {
    slug: yellowStory.path.split("/").pop(),
    title: yellowStory.headline,
    excerpt: "Четыре буквы, «2.0» и вырез посередине суппорта. Сравните обе стороны машины и найдите, куда поместились цифры.",
    date: yellowStory.dateLabel,
    readTime: yellowStory.readTime,
    image: yellowStory.teaser,
    tag: "Из мастерской",
    tagColor: "#ffda36",
  },
  {
    slug: nightStory.path.split("/").pop(),
    title: nightStory.headline,
    excerpt: "В 23:10 спицы тёмные. В 01:03 они уже серебристые. Переключайте кадры и следите за тремя буквами на спице.",
    date: nightStory.dateLabel,
    readTime: nightStory.readTime,
    image: "/night-teaser.webp",
    tag: "Ночная смена",
    tagColor: "#ff9b48",
  },
  {
    slug: "polirovka-kuzova-honda-crz",
    title: "Полировка кузова Honda CR-Z: убираем царапины и свили",
    excerpt: "Чёрный кузов весь в свилях и царапинах — смотрим как проходит процесс от мойки до зеркального финиша. Фото до и после, видео процесса.",
    date: "5 июня 2026",
    readTime: "3 мин",
    image: "/polish-after.webp",
    tag: "Наши работы",
    tagColor: "#ffd700",
  },
  {
    slug: "kastomnyy-dizayn-grafit-chernyy",
    title: "Кастомный дизайн: графит + чёрный мат",
    excerpt: "Три слоя порошковой краски разных цветов и алмазная проточка на станке с ЧПУ — так получается этот двухтоновый кастом. Пять ракурсов готового комплекта.",
    date: "2 июня 2026",
    readTime: "2 мин",
    image: "/custom2-11.webp",
    tag: "Наши работы",
    tagColor: "#bf00ff",
  },
  {
    slug: "kastomnyy-dizayn-diskov",
    title: "Кастомный дизайн дисков: чёрный + алюмохром",
    excerpt: "Четыре слоя работы на каждом диске — грунт, алюмохром жидкарь, маскировка + чёрный жидкарь, порошковый лак. Разбираем процесс и показываем результат.",
    date: "16 мая 2026",
    readTime: "3 мин",
    image: "/custom-after.webp",
    tag: "Наши работы",
    tagColor: "#bf00ff",
  },
  {
    slug: "pokraska-supportov",
    title: "Покраска суппортов: зачем, как и сколько стоит",
    excerpt: "Яркие суппорты сквозь спицы — один из самых заметных тюнингов. Разбираем почему нельзя обычную краску, как проходит процесс и что получается в итоге.",
    date: "16 мая 2026",
    readTime: "4 мин",
    image: "/support-red.webp",
    tag: "Покраска суппортов",
    tagColor: "#ff6b00",
  },
  {
    slug: "pokraska-diskov-nissan",
    title: "Покраска дисков Nissan: до и после — реальный кейс",
    excerpt: "Четыре диска R17 с потёртым заводским серебристым — восстановили цвет порошковой покраской в три слоя. Сплит-фото, видео готового комплекта.",
    date: "14 мая 2026",
    readTime: "2 мин",
    image: "/work-nissan-compare.webp",
    tag: "Наши работы",
    tagColor: "#f0b429",
  },
  {
    slug: "almaznaya-prochka-video-protsessa",
    title: "Алмазная проточка дисков: видео процесса и реальный результат",
    excerpt: "Показываем как это выглядит изнутри — станок с ЧПУ, алмазный резец, вращающийся диск. И результат: многоспицевые диски с зеркальными спицами и тёмным ободом.",
    date: "19 мая 2026",
    readTime: "4 мин",
    image: "/prochka-diamond-result.webp",
    tag: "Алмазная проточка",
    tagColor: "#00d4ff",
  },
  {
    slug: "pokraska-diskov-v-chernyy",
    title: "Покраска дисков в чёрный цвет: матовый, глянец, антрацит — что выбрать",
    excerpt: "Чёрный — самый популярный цвет для дисков. Разбираем три варианта: матовый, глянец и антрацит — чем отличаются, что практичнее и какой подойдёт именно вам.",
    date: "12 мая 2026",
    readTime: "4 мин",
    image: "/pokraska-9.webp",
    tag: "Покраска дисков",
    tagColor: "#ff6b00",
  },
  {
    slug: "remont-litogo-diska-tsena",
    title: "Сколько стоит ремонт литого диска в Москве: цены и технологии",
    excerpt: "Правка, сварка TIG, технология Димет — объясняем когда что применяется, называем честные цены и рассказываем когда диск восстановим, а когда нет.",
    date: "5 мая 2026",
    readTime: "5 мин",
    image: "/work-1.webp",
    tag: "Ремонт дисков",
    tagColor: "#ff0080",
  },
  {
    slug: "almaznaya-prochka-diskov-chto-eto",
    title: "Алмазная проточка дисков: что это, кому подходит и сколько стоит",
    excerpt: "Разбираем технологию diamond cut по шагам: как работает станок с ЧПУ, чем отличается от полировки, когда имеет смысл делать и почему проточка стоит " + rub(fixed.lathe) + " за диск.",
    date: "28 апреля 2026",
    readTime: "5 мин",
    image: "/prochka-1.webp",
    tag: "Алмазная проточка",
    tagColor: "#00d4ff",
  },
];

export default function Blog() {
  return (
    <div className="workshop-blog" style={{ fontFamily: "'Nunito', sans-serif", background: "#08090c", color: "#fff", minHeight: "100vh" }}>
      <Helmet>
        <title>Блог о дисках — советы, технологии, цены | BI Color</title>
        <meta name="description" content="Статьи об алмазной проточке, покраске и восстановлении дисков. Советы от мастеров BI Color в Москве." />
        <link rel="canonical" href="https://bi-color.ru/blog" />
        <link rel="alternate" type="application/rss+xml" title="BI Color — блог о дисках (Яндекс.Турбо)" href="https://bi-color.ru/turbo.rss" />
        <meta property="og:url" content="https://bi-color.ru/blog" />
        <meta property="og:type" content="website" />
        <meta property="og:description" content="Статьи об алмазной проточке, покраске и восстановлении дисков. Советы от мастеров BI Color в Москве." />
        <meta property="og:title" content="Блог BI Color — о дисках и покрытиях" />
        <meta property="og:image" content="https://bi-color.ru/og-image.png" />
      </Helmet>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700&family=Rajdhani:wght@500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        a { color: inherit; text-decoration: none; }
        .blog-lead { display: grid; grid-template-columns: 44% 1fr; border: 1px solid #343539; grid-column: 1 / -1; border-radius: 20px; overflow: hidden; background: #15151a; }
        .blog-lead img { display: block; height: 100%; width: 100%; object-fit: cover; }
        .blog-lead > div { padding: 32px; align-self: center; }
        .blog-lead span { color: #ff9b48; font-size: 13px; font-weight: 750; }
        .blog-lead time { font-size: 13px; color: #bbbcc5; margin-left: 14px; }
        .blog-lead h2 { margin: 14px 0; font: 760 clamp(26px, 3vw, 34px)/1.1 var(--sans); letter-spacing: -.035em; text-wrap: balance; }
        .blog-lead p { font-size: 16px; color: #cccdd4; line-height: 1.55; }
        .blog-lead strong { display: inline-block; color: #ff9b48; margin-top: 18px; font-size: 15px; }
        .blog-lead:hover { border-color: #ff9b48; }
        .post-card:hover .post-img { transform: scale(1.04); }
        @media (max-width: 768px) {
          .blog-hero { padding: 98px 20px 32px !important; }
          .blog-lead { grid-template-columns: 1fr; }
          .blog-lead img { height: auto; aspect-ratio: 1.55; }
          .blog-lead > div { padding: 20px; }
          .blog-grid { padding: 0 20px 80px !important; grid-template-columns: 1fr !important; }
          .site-hdr-nav { display: none !important; }
        }
      `}</style>

      {/* HEADER */}
      <SiteHeader />

      {/* HERO */}
      <section className="blog-hero" style={{ padding: "130px 40px 50px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <Link to="/" style={{ fontFamily: "'Rajdhani'", fontSize: 13, color: "rgba(255,255,255,.35)", letterSpacing: 1 }}>Главная</Link>
          <span style={{ color: "rgba(255,255,255,.2)" }}>›</span>
          <span style={{ fontFamily: "'Rajdhani'", fontSize: 13, color: "rgba(255,107,0,.7)", letterSpacing: 1 }}>Блог</span>
        </div>
        <h1 style={{ fontFamily: "var(--sans)", fontWeight: 750, fontSize: "clamp(36px, 5vw, 64px)", lineHeight: 1, marginBottom: 16 }}>
          Блог о <span style={{ background: "linear-gradient(135deg,#ff6b00,#ff0080)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>дисках</span>
        </h1>
        <p style={{ fontSize: 16, color: "#bdbfc6", lineHeight: 1.7 }}>
          Снимаем в мастерской во Внуково и рассказываем, как меняются ваши диски.
        </p>
      </section>

      {/* POSTS GRID */}
      <main className="blog-grid" style={{ maxWidth: 900, margin: "0 auto", padding: "0 40px 100px", display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 24 }}>
        <Link to={probeStory.path} className="blog-lead">
          <img src={probeStory.teaser} alt={probeStory.alt} width="744" height="600" fetchPriority="high" />
          <div>
            <span>Из мастерской</span>{" "}<time dateTime={probeStory.date}>{probeStory.dateLabel}</time>
            <h2>{probeStory.headline}</h2>
            <p>Тонкая иголка будто уходит в металл. Отодвинем камеру, найдём её на целом диске и посмотрим, где заканчивается щуп и начинается отражение.</p>
            <strong>Рассмотреть фото · {probeStory.readTime} →</strong>
          </div>
        </Link>
        {POSTS.map((post) => (
          <Link key={post.slug} to={`/blog/${post.slug}`} className="post-card" style={{
            display: "block", background: "rgba(255,255,255,.03)",
            border: "1px solid rgba(255,255,255,.08)", borderRadius: 20, overflow: "hidden",
            transition: "border-color .25s, transform .25s",
          }}>
            <div style={{ height: 220, overflow: "hidden" }}>
              <img loading="lazy" src={post.image} alt={post.title} className="post-img"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform .4s ease" }} />
            </div>
            <div style={{ padding: "24px 24px 28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
                <span style={{ fontFamily: "'Rajdhani'", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: post.tagColor, padding: "3px 10px", border: `1px solid ${post.tagColor}44`, borderRadius: 50 }}>{post.tag}</span>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,.25)" }}>{post.date} · {post.readTime}</span>
              </div>
              <h2 style={{ fontFamily: "'Rajdhani'", fontSize: 20, fontWeight: 700, lineHeight: 1.25, marginBottom: 10 }}>{post.title}</h2>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,.45)", lineHeight: 1.65 }}>{post.excerpt}</p>
              <div style={{ marginTop: 20, fontFamily: "'Rajdhani'", fontSize: 14, fontWeight: 600, color: "#ff6b00", letterSpacing: 0.5 }}>Читать →</div>
            </div>
          </Link>
        ))}
      </main>

      {/* FOOTER */}
      <footer style={{ background: "#050508", borderTop: "1px solid rgba(255,255,255,.05)", padding: "28px 40px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <Link to="/"><Logo /></Link>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,.2)" }}>© 2026 BI Color · bi-color.ru</div>
        </div>
      </footer>
    </div>
  );
}
