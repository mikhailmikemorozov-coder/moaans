import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { SiteHeader } from "../../components/SiteHeader";
import { Logo } from "../../components/Logo";
import { contactLinks } from "../../lib/contactLinks";
import { nightStory } from "../../lib/nightStory";
import { yellowStory as story } from "../../lib/yellowStory";
import "./YellowCalipers.css";

const views = [
  {
    id: "before", label: "До",
    photos: [
      ["/yellow-before-left.webp", "Жёлтый суппорт без надписи слева от тормозного диска", "17:26 · По краю выреза на жёлтой поверхности видна тёмная полоса."],
      ["/yellow-before-right.webp", "Жёлтый суппорт без надписи с другой стороны машины", "18:19 · С другого борта хорошо видно, как мало места для букв в середине."],
    ],
  },
  {
    id: "after", label: "После",
    photos: [
      ["/yellow-after-left.webp", "Суппорт слева от тормозного диска, первая красная буква внизу", "19:46 · Слева от диска надпись читается снизу вверх."],
      ["/yellow-after-right.webp", "Суппорт справа от тормозного диска, первая красная буква вверху", "19:45 · Справа от диска надпись читается сверху вниз."],
    ],
  },
  {
    id: "close", label: "Крупно",
    photos: [
      ["/support-fitted.webp", "Красная двойка и ноль между буквами и полукруглым вырезом", "Под двумя средними буквами видно «2.0». Точка тоже на месте."],
      ["/support-detail.webp", "Вид сбоку на красные буквы разной высоты на жёлтом суппорте", "С этого ракурса видно, как крайние буквы заходят на широкие части корпуса."],
    ],
  },
];

function BothSides() {
  return (
    <fieldset className="yellow-views">
      <legend>Сравнить фотографии с двух сторон машины</legend>
      {views.map(({ id, label }) => (
        <label key={id}>
          <input type="radio" name="caliper-view" value={id} defaultChecked={id === "after"} />
          <span>{label}</span>
        </label>
      ))}
      {views.map(({ id, photos }) => (
        <div key={id} className={`yellow-pair yellow-${id}`}>
          {photos.map(([src, alt, caption]) => (
            <figure key={src}>
              <img src={src} alt={alt} width="1080" height="1080" loading="lazy" />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      ))}
    </fieldset>
  );
}

export default function YellowCalipers() {
  return (
    <div className="yellow-story">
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
          <header className="yellow-intro">
            <div>
              <div className="yellow-meta">
                <Link to="/blog">← Блог</Link>
                <time dateTime={story.date}>{story.dateLabel}</time>
                <span>{story.readTime}</span>
              </div>
              <p className="yellow-kicker">Покраска суппортов · Внуково</p>
              <h1>Жёлтые до и после. <em>Что изменилось?</em></h1>
              <p className="yellow-lead">В 17:26 на фото из мастерской — жёлтый суппорт. В 19:46 — снова жёлтый. Только теперь на нём четыре красные буквы. А если подойти поближе, найдётся и вторая строка.</p>
            </div>
            <figure>
              <img src="/support-lettering.webp" width="1360" height="893" fetchPriority="high" alt="Жёлтый суппорт на верстаке, красные буквы огибают вырез, над ним цифры 2.0" />
              <figcaption>На верстаке хорошо видно, как близко к вырезу подошёл ноль.</figcaption>
            </figure>
          </header>

          <section className="yellow-copy">
            <h2>Как нашлось место для «2.0»?</h2>
            <p>Проведите мысленно прямую от нижнего края первой буквы до нижнего края последней. Середина строки повиснет в воздухе. Там, где на бумаге спокойно поместилась бы ещё пара букв, у суппорта полукруглый вырез.</p>
            <p>Жёлтый цвет мы оставили. Первую и последнюю буквы сделали почти во всю высоту корпуса, а две средние вытянули вдоль верхней дуги. Под ними как раз осталось место для второй строки — «2.0».</p>
          </section>

          <section className="yellow-gallery">
            <div className="yellow-copy">
              <p className="yellow-kicker">18 декабря · В мастерской BI Color</p>
              <h2>А теперь обойдём машину</h2>
              <p>Найдите первую «С» на обоих снимках. С одного борта она внизу, с другого — вверху. Если читать по часовой стрелке вдоль края тормозного диска, буквы идут в одном и том же порядке.</p>
              <p>Выберите «До», чтобы увидеть форму корпуса без букв, или «Крупно», чтобы разглядеть вторую строку.</p>
            </div>
            <BothSides />
          </section>

          <section className="yellow-copy yellow-advice">
            <h2>Что должно читаться с двух шагов?</h2>
            <p>Вернитесь с крупного плана на «После». Красные буквы видны сразу, а точку между цифрами приходится искать. Если для вас важнее всего номер, скажите об этом до покраски. Тогда крупнее сделаем именно цифры.</p>
            <p>Взгляните ещё раз на фотографии. Чего в кадре не хватает? Самого колеса. Стоит поставить его на место, и перед надписью может оказаться спица.</p>
            <p>Для эскиза пришлите нам два фото. Сначала снимите колесо целиком, прямо с высоты ступицы. Затем покажите сам суппорт через просвет между спицами. Добавьте текст и отметьте, что в нём главное. Так мы сможем подобрать размер букв под ваше колесо.</p>
            <div className="yellow-actions">
              <a href={contactLinks.telegram} target="_blank" rel="noopener noreferrer">Отправить фото мастеру ↗</a>
              <Link to="/pokraska-supportov-moskva">Покраска суппортов и цены →</Link>
            </div>
          </section>
          <aside className="yellow-more">
            <p className="yellow-kicker">Ещё из мастерской</p>
            <Link to={nightStory.path}>{nightStory.headline} →</Link>
            <Link to="/blog/pokraska-supportov">Как проходит покраска суппортов →</Link>
          </aside>
        </article>
      </main>
      <footer><Link to="/"><Logo /></Link><Link to="/blog">Все статьи BI Color →</Link></footer>
    </div>
  );
}
