import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { SiteHeader } from "../../components/SiteHeader";
import { Logo } from "../../components/Logo";
import { contactLinks } from "../../lib/contactLinks";
import { rimStory as story } from "../../lib/rimStory";
import "./RimWelding.css";

const clip = "/obod-svarka.mp4";

function WeldingClip() {
  const player = useRef(null);
  const [view, setView] = useState("cover");
  const [failed, setFailed] = useState(false);

  function play() {
    const video = player.current;
    setFailed(false);
    setView("video");
    video.parentElement.scrollIntoView({ block: "nearest" });
    // Assign the source only in the click handler, including on mobile.
    if (!video.hasAttribute("src")) video.src = clip;
    else if (video.error) video.load();
    else video.currentTime = 0;
    video.play().catch(error => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  function toggleFrame() {
    player.current.pause();
    setView(view === "frame" ? "cover" : "frame");
    setFailed(false);
  }

  return (
    <figure className="rim-media">
      <div className="rim-screen">
        {view === "cover" && (
          <button className="rim-play" type="button" onClick={play} aria-describedby="rim-note" aria-label="Смотреть видео сварки, 3 секунды">
            <img src="/obod-arc.webp" alt={story.alt} width="1000" height="1250" fetchPriority="high" />
            <span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 1 15 8 3 15Z" fill="currentColor" /></svg>Смотреть видео · 0:03</span>
          </button>
        )}
        <video hidden={view !== "video"} ref={player} controls playsInline preload="none" poster="/obod-arc.webp"
          aria-label="Сварка обода. Мастер отводит горелку, на ближнем краю видна канавка" />
        {view === "frame" && (
          <div className="rim-frame">
            <img src="/obod-pause.webp" width="720" height="900" alt="В круге видна V-образная канавка на ближней кромке обода" />
            <span>0:02 · Стоп-кадр</span>
          </div>
        )}
      </div>
      <figcaption>
        <span id="rim-note">{view === "frame" ? "В круге — та самая буква V." : "Яркая вспышка · Без звука"}</span>
        <button type="button" onClick={toggleFrame}>{view === "frame" ? "К обложке видео" : "Открыть стоп-кадр"}</button>
      </figcaption>
      {failed && <p role="alert">Не удалось запустить видео. <a href={clip}>Открыть MP4 отдельно ↗</a></p>}
    </figure>
  );
}

export default function RimWelding() {
  return (
    <div className="rim-story">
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
              <p className="rim-label">Сварка диска · Внуково</p>
              <h1>Что видно, <em>когда гаснет дуга?</em></h1>
              <p className="rim-lead">Всего три секунды сварки. На второй мастер отводит горелку, и на краю диска проступает буква V.</p>
              <p className="rim-guide">Огонёк уйдёт вправо и вверх. Смотрите на ближний край обода, прямо посередине кадра.</p>
            </div>
            <WeldingClip />
          </header>

          <section className="rim-earlier">
            <figure>
              <img src="/obod-wheel.webp" alt="Над ободом виден шлифовальный круг, на кромке между красными метками — узкая канавка" width="800" height="1000" loading="lazy" />
              <figcaption><b>16:41:52</b> Диск с внутренней стороны. Спицы в глубине, кромка прямо перед нами.</figcaption>
            </figure>
            <div className="rim-copy">
              <p className="rim-label">9 октября · Мастерская BI Color</p>
              <h2>Четырьмя минутами раньше</h2>
              <p>Откуда взялась эта буква? Похоже, будто след на ободе оставила горелка. Давайте посмотрим, что мы сняли до сварки.</p>
              <p>Над диском ещё крутится шлифовальный круг. Чуть ниже на серой кромке видны два красных штриха, а между ними уже есть та самая V.</p>
              <p>Так выглядит канавка, которую мы подготовили под сварку. К этому моменту мы уже сняли часть металла. Каким было повреждение, когда диск привезли, по этой выемке не определить.</p>
            </div>
          </section>

          <section className="rim-angles">
            <h2>Четыре секунды между снимками</h2>
            <p>За это время мы успели заглянуть под край обода. Найдите красные штрихи на обоих фото и проследите, где они соединяются.</p>
            <div className="rim-pair">
              <figure>
                <img src="/obod-edge.webp" width="1120" height="840" alt="Вид на торец обода, узкая канавка между двумя красными штрихами" loading="lazy" />
                <figcaption><b>16:45:06</b> Смотрим прямо на кромку. Красные линии уходят за край.</figcaption>
              </figure>
              <figure>
                <img src="/obod-groove.webp" width="1120" height="840" alt="Под кромкой виден красный контур вокруг светлого участка со следами инструмента" loading="lazy" />
                <figcaption><b>16:45:10</b> Снизу виден весь красный контур. Внутри него на металле остались тонкие полоски от инструмента.</figcaption>
              </figure>
            </div>
          </section>

          <section className="rim-copy rim-advice">
            <h2>Какие фото прислать мастеру?</h2>
            <p>Если бы у нас остался только последний снимок, мы бы отлично видели каждую полоску на металле. А вот с какой стороны диска снят этот участок, пришлось бы угадывать.</p>
            <p>Поэтому, если диск уже снят, начните с общего плана. Пусть в кадр попадут и спицы, и весь обод. Затем подойдите ближе и снимите повреждение прямо и немного сбоку. Оставьте в обоих кадрах один ориентир, например ближайшую спицу.</p>
            <p>В сообщении можно просто обвести нужное место на копии снимка. Оригинал тоже пришлите — под линией на экране легко спрятать мелкую деталь.</p>
            <p>Так мы заранее поймём, где искать повреждение. Решение о ремонте примем после осмотра диска в мастерской.</p>
            <div className="rim-actions">
              <a href={contactLinks.telegram} target="_blank" rel="noopener noreferrer">Показать диск мастеру ↗</a>
              <Link to="/remont-diskov-moskva">Ремонт дисков и цены →</Link>
            </div>
          </section>
          <aside className="rim-more">
            <p className="rim-label">Читать дальше</p>
            <Link to="/blog/remont-litogo-diska-tsena">От чего зависит стоимость ремонта литого диска →</Link>
          </aside>
        </article>
      </main>
      <footer><Link to="/"><Logo /></Link><Link to="/blog">Все статьи BI Color →</Link></footer>
    </div>
  );
}
