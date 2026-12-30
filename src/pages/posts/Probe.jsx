import { ArticleQuote } from "../../components/ArticleQuote";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { SiteHeader } from "../../components/SiteHeader";
import { Logo } from "../../components/Logo";
import { contactLinks } from "../../lib/contactLinks";
import { probeStory as story } from "../../lib/probeStory";
import { spokesStory } from "../../lib/spokesStory";
import "./RimWelding.css";
import "./Probe.css";

const views = [
  {
    label: "Щуп", src: "/probe-macro.webp", alt: story.alt,
    caption: "Под зелёным кольцом видна иголка. Где у неё кончик?",
  },
  {
    label: "Спица", src: "/probe-spoke.webp",
    alt: "Щуп над широкой спицей возле обода, слева виден центр диска",
    caption: "У самого обода тень от станка накрывает спицу. В этой тени и блестит иголка.",
  },
  {
    label: "Весь диск", src: "/probe-wheel.webp",
    alt: "Серебристый пятиспицевый диск на станке с жёлтым корпусом",
    caption: "Справа вверху, над дальней спицей, осталось крошечное зелёное колечко.",
  },
];

function ProbePhotos() {
  const [current, setCurrent] = useState(views[0]);
  return (
    <figure className="probe-photos">
      <img src={current.src} alt={current.alt} width="960" height="1200" fetchPriority="high" />
      <div role="group" aria-label="Выберите план">
        {views.map(view => (
          <button key={view.label} type="button" aria-pressed={view === current} onClick={() => setCurrent(view)}>
            {view.label}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">{current.caption}</figcaption>
    </figure>
  );
}

export default function Probe() {
  return (
    <div className="rim-story probe-story">
      <Helmet>
        <title>{story.title}</title>
        <meta name="description" content={story.description} />
        <link rel="canonical" href={story.canonical} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={story.canonical} />
        <meta property="og:title" content={story.headline} />
        <meta property="og:description" content={story.description} />
        <meta property="og:image" content={story.image} />
        <meta property="article:published_time" content={story.date} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org", "@type": "BlogPosting",
          headline: story.headline, description: story.description, image: story.image,
          datePublished: story.date, mainEntityOfPage: story.canonical,
          author: { "@type": "Organization", name: "BI Color", url: "https://bi-color.ru" },
        })}</script>
      </Helmet>
      <SiteHeader />
      <main>
        <article>
          <header className="rim-intro">
            <div>
              <div className="rim-meta">
                <Link to="/blog">← Блог</Link>
                <time dateTime={story.date}>{story.dateLabel}</time>
                <span>{story.readTime}</span>
              </div>
              <p className="rim-label">Из мастерской · Внуково</p>
              <h1>Щуп и его <em>двойник</em></h1>
              <p className="rim-lead">Сняли щуп станка так близко, что сами засмотрелись. Тонкая иголка будто уходит прямо в металл. А ведь здесь у неё есть двойник.</p>
              <p className="rim-guide">Переключитесь на «Весь диск» и попробуйте найти ту же иголку. Подсказка — зелёное кольцо.</p>
            </div>
            <ProbePhotos />
          </header>

          <section className="rim-angles">
            <h2>Между ними есть просвет</h2>
            <p>Нашли два снимка, на которых всё сходится. На первом под кончиком щупа видна тонкая светлая чёрточка. Это его отражение в спице. Между ними ещё помещается полоска тени.</p>
            <div className="rim-pair">
              <figure>
                <img src="/probe-gap.webp" alt="Между кончиком щупа и светлой полоской на спице виден тёмный промежуток" width="1120" height="840" loading="lazy" />
                <figcaption><b>14:04:11</b> Иголка сверху, её бледный двойник снизу. Чуть правее видна короткая тёмная линия.</figcaption>
              </figure>
              <figure>
                <img src="/probe-touch.webp" alt="Кончик и отражение сходятся в точке, от которой вправо тянется тёмная линия" width="1120" height="840" loading="lazy" />
                <figcaption><b>14:04:49</b> Теперь все три линии сходятся в одной точке. Вот где заканчивается щуп.</figcaption>
              </figure>
            </div>
          </section>

          <section className="rim-copy rim-advice">
            <h2>Зачем станку иголка?</h2>
            <p>Посмотрите на спицу сбоку. Видите, как она изгибается по пути от центра диска к ободу? Перед алмазной проточкой нужно узнать, где поверхность выше, где ниже и на сколько.</p>
            <p>Для этого и нужен измерительный щуп. Его кончик касается спицы в нескольких точках, а станок записывает высоту в каждой из них. Если соединить эти точки на чертеже, получится профиль спицы.</p>
            <p>По этому профилю задают путь алмазного резца. Вот он уже снимает тонкий слой металла. Сам щуп только измеряет.</p>
          </section>

          <section className="rim-earlier">
            <figure>
              <img src="/probe-glint.webp" alt="На двух верхних спицах пятиспицевого диска видны радужные полосы и жёлтый блик" width="1080" height="1080" loading="lazy" />
              <figcaption><b>14:55</b> Ещё одна маленькая радуга прячется внизу на ободе, чуть правее середины.</figcaption>
            </figure>
            <div className="rim-copy">
              <p className="rim-label">25 декабря · BI Color</p>
              <h2>А откуда взялся жёлтый?</h2>
              <p>Листаем дальше. На снимке в 14:55 щупа над диском уже не видно. Зато на правой верхней спице появилась широкая жёлтая полоса. Поднимите взгляд чуть выше. Узнаёте цвет станка?</p>
              <p>На соседней спице у самого центра и вовсе радуга. А если посмотреть на боковины обеих спиц, там всё тот же спокойный серебристый цвет.</p>
            </div>
          </section>

          <section className="rim-copy rim-advice">
            <h2>Полоска на диске. Царапина?</h2>
            <p>По одному снимку легко ошибиться. Вспомните, как убедительно выглядела наша иголка, пока мы не нашли кадр с просветом.</p>
            <p>Если заметили на диске подозрительную полоску, оставьте колесо на месте. Снимите спицу прямо, потом сместите телефон на ладонь в сторону и сделайте второй кадр. В обоих оставьте один ориентир, например отверстие под болт.</p>
            <p>Полоска переехала относительно отверстия? Похоже на отражение. Осталась на месте? Пришлите нам оба снимка. Посмотрим вместе и подскажем, что стоит проверить в мастерской.</p>
            <div className="rim-actions">
              <a href={contactLinks.telegram} target="_blank" rel="noopener noreferrer">Отправить фото в Telegram ↗</a>
              <Link to="/almaznaya-prochka-diskov">Алмазная проточка и цены →</Link>
              <ArticleQuote combined />
            </div>
          </section>
          <aside className="rim-more">
            <p className="rim-label">Читать дальше</p>
            <Link to={spokesStory.path}>{spokesStory.headline} →</Link>
          </aside>
        </article>
      </main>
      <footer><Link to="/"><Logo /></Link><Link to="/blog">Все статьи BI Color →</Link></footer>
    </div>
  );
}
