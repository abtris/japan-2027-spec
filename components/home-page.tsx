import { copy, itinerary, mapStops, type Locale } from "../lib/content";
import { latestPublished, postsByChapter } from "../lib/journal-navigation";
import type { JournalEntry } from "../lib/entries";
import { SiteFooter, SiteHeader } from "./site-shell";

export function HomePage({ locale, entries }: { locale: Locale; entries: JournalEntry[] }) {
  const text = copy[locale];
  const english = locale === "en";
  const entryPrefix = english ? "/en/entries" : "/entries";
  const latest = latestPublished(entries);
  const chapterPosts = postsByChapter(itinerary, entries);
  const date = new Intl.DateTimeFormat(english ? "en-GB" : "cs-CZ", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <SiteHeader locale={locale} />
      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__content">
            <p className="eyebrow">{text.routeEyebrow}</p>
            <h1 id="hero-title">{text.heroTitle}</h1>
            <p className="hero__intro">{text.heroIntro}</p>
            <div className="hero__links">
              <a className="hero__link" href="#route">
                <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M22 12v19m-8-8 8 8 8-8" />
                </svg>
                {text.heroLink}
              </a>
              {latest && <a className="text-link hero__latest" href={`${entryPrefix}/${latest.slug}/`}>{english ? "Latest entry" : "Nejnovější zápisek"} <span aria-hidden="true">↗</span></a>}
            </div>
          </div>
          <div className="highlights">
            {mapStops.filter(stop => ["day-4", "day-6-8", "day-13"].includes(stop.id)).map(stop => (
              <a key={stop.id} href={`#${stop.id}`}>
                <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.7" />
                </svg>
                <span>{english ? (stop.number.includes("–") ? "Days" : "Day") : "Den"} {stop.number}</span>
                <strong>{stop[locale]}</strong>
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M3 17 16 4M5 4h11v11" />
                </svg>
              </a>
            ))}
          </div>
        </section>

        <section className="intro section" id="about" aria-labelledby="about-title">
          <div><p className="eyebrow">{text.introEyebrow}</p><h2 id="about-title">{text.introTitle}</h2></div>
          <div className="intro__copy">{text.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </section>

        <section className="journal section" id="journal" aria-labelledby="journal-title">
          <div className="section-heading">
            <div><p className="eyebrow">{text.journalEyebrow}</p><h2 id="journal-title">{text.journal}</h2></div>
            <p className="section-heading__note">{text.journalNote}</p>
          </div>
          <ol className="entry-grid">
            {entries.map((entry, index) => {
              const photo = entry.photos[0];
              return (
                <li key={entry.slug}>
                  <a className={`entry-card${photo ? "" : " entry-card--note"}`} href={`${entryPrefix}/${entry.slug}/`}>
                    {photo ? <img className="entry-card__image" src={photo.url} alt={english ? photo.altEn : photo.altCs} loading="lazy" /> : <div className="entry-card__paper" aria-hidden="true"><span>{english ? "Notes before departure" : "Zápisky před odletem"}</span><span className="entry-card__folio">{String(entries.length - index).padStart(2, "0")}</span><span>Praha → 日本</span></div>}
                    <div className="entry-card__copy">
                      <span className="entry-card__meta"><time dateTime={entry.date}>{date.format(new Date(entry.date))}</time> · {english ? entry.placeEn : entry.placeCs}</span>
                      <h3>{english ? entry.titleEn : entry.titleCs}</h3>
                      <p>{english ? entry.summaryEn : entry.summaryCs}</p>
                      <span className="text-link">{text.read} <span aria-hidden="true">↗</span></span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="route-section section" id="route" aria-labelledby="route-title">
          <div className="section-heading">
            <div><p className="eyebrow">{text.routeEyebrow}</p><h2 id="route-title">{text.routeTitle}</h2></div>
            <p className="section-heading__note">{text.routeNote}</p>
          </div>
          <div className="route-layout">
            <figure className="journey-map">
              <a href="/assets/japan-expedition-route.png" target="_blank" rel="noreferrer" aria-label={english ? "Open full-size journey map (new tab)" : "Otevřít mapu v plné velikosti (nová karta)"}>
                <img src="/assets/japan-expedition-route.png" alt={text.mapAlt} width="1024" height="1536" loading="lazy" decoding="async" />
              </a>
              <figcaption>{english ? "Our route, from the first landing to the last photograph." : "Naše trasa od prvního přistání po poslední fotografii."}<a className="text-link" href="/assets/japan-expedition-route.png" target="_blank" rel="noreferrer">{english ? "Enlarge map (new tab)" : "Zvětšit mapu (nová karta)"} <span aria-hidden="true">↗</span></a></figcaption>
            </figure>
            <div className="itinerary" id="itinerary">
              <div className="itinerary-heading"><h3>{text.itinerary}</h3><span>{english ? "15 days · 13 chapters" : "15 dní · 13 kapitol"}</span></div>
              <ol className="itinerary-list">
                {itinerary.map((day) => <li id={day.id} key={day.id}>
                  <details className="day-card">
                    <summary><span className="day-card__number">{day.number}</span><span className="day-card__heading"><span>{english ? day.enTitle : day.csTitle}</span><time dateTime={day.date}>{english ? day.enDate : day.csDate}</time>{chapterPosts.has(day.id) && <small className="day-card__journal">{english ? "Journal entries available" : "Zápisky z cesty"}</small>}</span><span className="day-card__toggle" aria-hidden="true">+</span></summary>
                    <p>{english ? day.enText : day.csText}</p>
                    {chapterPosts.has(day.id) && <ul className="day-card__posts">
                      {chapterPosts.get(day.id)?.map((entry) => <li key={entry.slug}>
                        <a href={`${entryPrefix}/${entry.slug}/`}>
                          {entry.photos[0] && <img src={entry.photos[0].url} alt="" width="56" height="42" loading="lazy" decoding="async" />}
                          <span>{english ? entry.titleEn : entry.titleCs}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      </li>)}
                    </ul>}
                  </details>
                </li>)}
              </ol>
              <p className="map-key">{text.itineraryNote}</p>
            </div>
          </div>
        </section>

        <section className="closing-image" aria-label={english ? "Japan 2027" : "Japonsko 2027"}><span aria-hidden="true">✳</span><p>{text.closing}</p><span className="eyebrow">{english ? "See you along the way." : "Uvidíme se cestou."}</span></section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
