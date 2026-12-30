import { ArticleQuote } from "../../components/ArticleQuote";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { SiteHeader } from "../../components/SiteHeader";
import { Logo } from "../../components/Logo";
import { nightStory as story } from "../../lib/nightStory";
import "./NightShift.css";

const frames = [
  {
    time: "23:10", label: "У станка", src: "/night-2310.webp",
    alt: "Тёмный восьмиспицевый диск MKW под резцом станка",
    caption: "Посмотрите на верхнюю спицу, прямо под резцом. Видите три буквы?",
  },
  {
    time: "00:29", label: "До проточки", src: "/night-0029.webp",
    alt: "На тёмной спице справа от центра видны утопленные буквы MKW",
    caption: "Теперь надпись MKW справа, на три часа. Присмотритесь к буквам и откройте последний кадр.",
  },
  {
    time: "01:03", label: "После проточки", src: "/night-0103.webp",
    alt: "После алмазной проточки лицевые грани спиц стали серебристыми, а буквы MKW остались тёмными",
    caption: "Вот они, MKW. Теперь буквы темнее спицы. А у самого обода видны тонкие дуги от резца.",
  },
];

function NightFrames() {
  const [index, setIndex] = useState(0);
  const current = frames[index];
  return (
    <figure className="night-frames">
      <div className="night-frame">
        <img src={current.src} width="1140" height="1140" alt={current.alt} fetchPriority="high" />
        <span aria-hidden="true">{current.time}</span>
      </div>
      <div className="night-timeline" role="group" aria-label="Выберите время съёмки">
        {frames.map(({ time, label }, i) => (
          <button type="button" key={time} aria-pressed={index === i} onClick={() => setIndex(i)}>
            <strong>{time}</strong>{label}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">{current.caption}</figcaption>
    </figure>
  );
}

export default function NightShift() {
  return (
    <div className="night">
      <Helmet>
        <title>{story.title}</title>
        <meta name="description" content={story.description} />
        <link rel="canonical" href={story.canonical} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={story.headline} />
        <meta property="og:description" content={story.description} />
        <meta property="og:url" content={story.canonical} />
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
          <header className="night-intro">
            <div>
              <div className="night-meta">
                <Link to="/blog">← Блог</Link>
                <time dateTime={story.date}>{story.dateLabel}</time>
                <span>{story.readTime}</span>
              </div>
              <p className="night-label">Ночная смена · Внуково</p>
              <h1>Зачем красить диск, если потом <em>снимать краску?</em></h1>
              <p className="night-lead">В 23:10 на станке стоит тёмный диск. В час ночи у него уже восемь серебристых спиц. Серебряной краски на них ни капли.</p>
              <p className="night-hint">Снимали в ночь с 16 на 17 ноября. Переключайте время под фото и следите за спицей с буквами MKW.</p>
            </div>
            <NightFrames />
          </header>

          <section className="night-copy">
            <h2>Всё выдают три буквы</h2>
            <p>Если смотреть только на последний кадр, можно решить, что мы покрасили спицы серебрянкой, а потом тонкой кистью вывели чёрные буквы. А теперь вернитесь на один кадр назад.</p>
            <p>Между этими снимками 34 минуты. На первом надпись MKW приходится искать по бликам. На втором она читается сразу. Изменился только фон.</p>
          </section>
          <div className="night-pair">
            <figure>
              <img src="/night-mark-before.webp" width="840" height="532" loading="lazy" alt="До проточки буквы MKW и лицевая часть спицы одного цвета" />
              <figcaption><strong>00:29</strong> Буквы видны по бликам на кромках.</figcaption>
            </figure>
            <figure>
              <img src="/night-mark-after.webp" width="840" height="532" loading="lazy" alt="Тёмные буквы MKW на светлом металле после проточки" />
              <figcaption><strong>01:03</strong> Тот же рельеф на светлом металле.</figcaption>
            </figure>
          </div>
          <section className="night-copy">
            <h2>Где заканчивается краска</h2>
            <p>Сначала красим спицы вместе с углублениями. Затем по лицевой стороне диска проходит алмазный резец. Он снимает покрытие и тонкий слой металла. Под лампой блестит сам алюминий.</p>
            <p>А буквы утоплены в спицу. Резец проходит над ними, поэтому внутри остаётся тёмная краска. По той же причине тёмными остались боковины спиц и маленькие углубления у обода. Вот зачем понадобился первый цвет.</p>
            <p>На этом серия фотографий заканчивается, а работа продолжается. После проточки покрываем диск прозрачным лаком, чтобы защитить открытый металл.</p>
            <h2>Куда смотреть на своём диске</h2>
            <p>Откройте фото колеса и мысленно обведите только верхние грани спиц. У одних дисков получится широкая серебристая звезда, у других — несколько тонких линий. А если в спице есть углублённая надпись, вы уже знаете, какого цвета она останется.</p>
            <p>Хотите прикинуть, как будет выглядеть ваш комплект? Сфотографируйте колесо прямо и немного сбоку. На первом снимке мы увидим рисунок спиц, на втором — их рельеф. По этим кадрам подскажем, какие участки можно выделить проточкой.</p>
            <div className="night-actions">
              <a href="https://t.me/+79652130999" target="_blank" rel="noopener noreferrer">Показать диск мастеру ↗</a>
              <Link to="/almaznaya-prochka-diskov">Цены на проточку →</Link>
              <ArticleQuote combined />
            </div>
          </section>
          <aside className="night-more">
            <p className="night-label">Ещё из мастерской</p>
            <Link to="/blog/almaznaya-prochka-video-protsessa">Как идёт резец по диску — видео со станка →</Link>
            <Link to="/blog/kastomnyy-dizayn-grafit-chernyy">Что получится, если соединить графит и чёрный мат →</Link>
          </aside>
        </article>
      </main>
      <footer><Link to="/"><Logo /></Link><Link to="/blog">Все статьи BI Color →</Link></footer>
    </div>
  );
}
