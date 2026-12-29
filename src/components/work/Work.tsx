import { featuredProjects } from "@/data/projects";
import { siteConfig } from "@/lib/constants";
import { COPY, type Locale } from "./copy";
import { Films } from "./Films";

const CV = "/cv/Alejandro_Padilla_CV.pdf";
const MAIL = `mailto:${siteConfig.email}`;

function live(slug: string) {
  const url = featuredProjects.find(({ featured }) => featured.slug === slug)?.demoUrl;
  if (!url) throw new Error(`No live project "${slug}"`);
  return url;
}

/** A recording of the published landing while someone scrolls it. */
function Film({ name, label }: { name: string; label?: string }) {
  const phone = name.endsWith("-movil");
  return (
    <video
      className={phone ? "phone" : "wide"}
      src={`/work/${name}.mp4`}
      poster={`/work/${name}.webp`}
      width={phone ? 468 : 1280}
      height={phone ? 1012 : 800}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

export function Work({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  return (
    <>
      <main>
        <div className="slot">
        <header className="sheet open">
          <nav>
            <a href={t.home.href}>{siteConfig.name}</a>
            <a href={t.other.href} lang={t.other.lang} hrefLang={t.other.lang}>{t.other.label}</a>
          </nav>
          <div className="say">
            <h1>{t.claim}</h1>
            <p>{t.who}</p>
            <p className="acts"><a className="act" href={MAIL}>{t.write}</a><a href={CV}>{t.cv}</a></p>
          </div>
          <div className="trio">
            <Film name="vg-movil" />
            <Film name="horno-movil" />
            {/* The third one is a system, not a landing: he does both. */}
            <img className="phone" src="/work/cata-portal-movil.webp" width={468} height={1013} alt="" />
          </div>
        </header>
        </div>

        {t.landings.map((l) => (
          <div className="slot" key={l.id}>
          <section className={`sheet landing ${l.id}`}>
            <h2>{l.name}</h2>
            <div className="screens">
              <Film name={`${l.id}-pc`} label={l.film} />
              <Film name={`${l.id}-movil`} />
            </div>
            <div className="say">
              <p>{l.line}</p>
              <p className="acts"><a className="act" href={live(l.slug)}>{l.visit}</a></p>
            </div>
          </section>
          </div>
        ))}

        <details className="inside">
          <summary><span>{t.inside.title}</span><b>{t.inside.open}</b></summary>
          <ul>
            {t.inside.screens.map((s) => (
              <li key={s.image}>
                <a href={`/work/${s.image}-1680.webp`}>
                  <img src={`/work/${s.image}-900.webp`} srcSet={`/work/${s.image}-900.webp 900w, /work/${s.image}-1680.webp 1680w`} sizes="(max-width: 900px) 84vw, 62vw" width={1440} height={900} alt="" loading="lazy" />
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
          <p>{t.inside.note}</p>
        </details>

        <section className="close">
          <h2>{t.close}</h2>
          <div className="say">
            <p>{t.terms}</p>
            <p className="acts">
              <a className="act" href={MAIL}>{t.write}</a>
              <a href={CV}>{t.cv}</a>
              <a href={siteConfig.linkedin}>LinkedIn</a>
              <a href={siteConfig.github}>GitHub</a>
            </p>
          </div>
        </section>
      </main>
      <button className="cue" type="button" data-track=".slot" data-more={t.cue[1]} aria-label={t.cue[2]}><span><b>{t.cue[0]}</b></span><i /></button>
      <Films />
    </>
  );
}
