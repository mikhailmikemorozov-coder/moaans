import { ArticleQuote } from "../../components/ArticleQuote";
import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { SiteHeader } from "../../components/SiteHeader";
import { Logo } from "../../components/Logo";
import { contactLinks } from "../../lib/contactLinks";
import { spokesStory as story } from "../../lib/spokesStory";
import { nightStory } from "../../lib/nightStory";
import "./RimWelding.css";
import "./Spokes.css";

const clip = "/spokes.mp4";
const frames = [
  { time: "5,4 с", src: "/spokes-5.4.webp", alt: "На вращающемся диске видны светлые кольца, спицы слились" },
  { time: "5,5 с", src: "/spokes-5.5.webp", alt: "Уже видны пять чёрных лепестков со светлыми краями" },
];

function SpokesClip() {
  const player = useRef(null);
  const [view, setView] = useState("cover");
  const [failed, setFailed] = useState(false);

  function revealClip() {
    player.current.parentElement.scrollIntoView({ block: "nearest", behavior: "instant" });
  }

  function play() {
    const video = player.current;
    setFailed(false);
    setView("video");
    revealClip();
    // Assign the source only after a user gesture, even when comparing frames.
    if (!video.hasAttribute("src")) video.src = clip;
    else if (video.error) video.load();
    else video.currentTime = 0;
    video.play().catch(error => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  function showFrame(index) {
    player.current.pause();
    revealClip();
    setFailed(false);
    setView(index);
  }

  return (
    <figure className="rim-media">
      <div className="rim-screen">
        {view === "cover" && (
          <button className="rim-play" type="button" onClick={play} aria-label="Смотреть видео, 7 секунд без звука">
            <img src={frames[0].src} alt={frames[0].alt} width="864" height="1080" fetchPriority="high" />
            <span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 1 15 8 3 15Z" fill="currentColor" /></svg>Смотреть видео · {story.duration}</span>
          </button>
        )}
        <video ref={player} hidden={view !== "video"} controls playsInline preload="none" poster={frames[0].src}
          aria-label="Диск вращается на станке. К концу ролика сквозь блеск проступают очертания спиц." />
        {typeof view === "number" && (
          <img width="864" height="1080" src={frames[view].src} alt={frames[view].alt} />
        )}
      </div>
      <figcaption>
        <span>{view === "cover" ? "Без звука" : <button type="button" onClick={play}>▶ {view === "video" ? "Сначала" : "Видео"}</button>}</span>
        <div className="spokes-frames" role="group" aria-label="Сравнить стоп-кадры">
          <span>Кадры</span>
          {frames.map((frame, index) => (
            <button type="button" key={frame.time} aria-pressed={view === index} onClick={() => showFrame(index)}>
              {frame.time}
            </button>
          ))}
        </div>
      </figcaption>
      {failed && <p role="alert">Не удалось запустить видео. <a href={clip}>Открыть MP4 отдельно ↗</a></p>}
    </figure>
  );
}

export default function Spokes() {
  return (
    <div className="rim-story spokes-story">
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
              <p className="rim-label">На станке · Внуково</p>
              <h1>Куда пропали <em>спицы?</em></h1>
              <p className="rim-lead">Снимаем чёрный диск с пятью спицами. Смотрим запись, а там блестящая тарелка с дыркой посередине.</p>
              <p className="rim-guide">Следите за краем диска. Под видео можно сравнить два кадра с разницей в десятую долю секунды.</p>
            </div>
            <SpokesClip />
          </header>

          <section className="rim-angles">
            <h2>А теперь посчитайте лепестки</h2>
            <p>На первом стоп-кадре у самого обода тянется тонкая светлая полоска. Чуть ближе к центру блестит ещё одно кольцо. Переключаем кадр, и оба кольца исчезают. Зато можно пересчитать все пять лепестков и даже разглядеть маленькие треугольники между ними.</p>
            <div className="rim-pair">
              <figure>
                <img src="/spokes-light.webp" alt="На светлом диске видны широкие спицы с узкими прорезями" width="1120" height="840" loading="lazy" />
                <figcaption><b>16:19</b> На светлом диске первым бросается в глаза изгиб широкой спицы. Прорезь похожа на каплю.</figcaption>
              </figure>
              <figure>
                <img src="/spokes-dark.webp" alt="На чёрном диске тонкая серебристая линия обводит каждый лепесток и треугольники между ними" width="1120" height="840" loading="lazy" />
                <figcaption><b>23:20</b> Тот же рисунок в чёрном. Теперь глаз идёт по светлому контуру. А каплю ещё нужно поискать.</figcaption>
              </figure>
            </div>
          </section>

          <section className="rim-earlier">
            <figure>
              <img src="/spokes-detail.webp" alt="Крупно одна спица. Серебристый контур огибает чёрную плоскость и узкую прорезь вместе" width="880" height="880" loading="lazy" />
              <figcaption>Нижняя спица крупным планом. Слева от прорези осталась узкая чёрная перемычка.</figcaption>
            </figure>
            <div className="rim-copy">
              <p className="rim-label">5 мая · Мастерская BI Color</p>
              <h2>Откуда столько блеска?</h2>
              <p>Когда мы увеличили нижнюю спицу на вечернем снимке, стало видно, как мало здесь серебристого. Почти вся спица чёрная, блестит только узкая грань по краю.</p>
              <p>Проведите пальцем по этой грани на экране. От центра она уходит к ободу, поворачивает, огибает прорезь снаружи и возвращается обратно. Получается замкнутый контур.</p>
              <p>А теперь представьте, что все пять таких контуров разом закрутились. На записи светлые края сливаются в кольца. Вот и наша тарелка.</p>
            </div>
          </section>

          <section className="rim-copy rim-advice">
            <h2>Что для вас «чёрный с серебром»?</h2>
            <p>Представьте, что серебристой сделали всю широкую часть спицы, а по краю оставили узкую чёрную полоску. Цвета те же два. А вот узнали бы вы теперь это колесо?</p>
            <p>Когда подбираете пример для нас, откройте фото на телефоне и отметьте на одной спице, где хочется оставить блеск. Для диска из ролика мы бы написали так.</p>
            <blockquote>«Хочу тонкую рамку вокруг каждой спицы. Середину и края прорези оставьте чёрными».</blockquote>
            <p>Пришлите нам этот пример и фото своего диска целиком. Посмотрим, как у него устроены грани, и обсудим, где получится провести такую линию.</p>
            <div className="rim-actions">
              <a href={contactLinks.telegram} target="_blank" rel="noopener noreferrer">Показать свой диск ↗</a>
              <Link to="/almaznaya-prochka-diskov">Алмазная проточка и цены →</Link>
              <ArticleQuote combined />
            </div>
          </section>
          <aside className="rim-more">
            <p className="rim-label">Читать дальше</p>
            <Link to={nightStory.path}>{nightStory.headline} →</Link>
          </aside>
        </article>
      </main>
      <footer><Link to="/"><Logo /></Link><Link to="/blog">Все статьи BI Color →</Link></footer>
    </div>
  );
}
