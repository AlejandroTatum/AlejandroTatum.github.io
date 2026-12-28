import { Fragment, type ReactNode } from "react";
import { preload } from "react-dom";
import { featuredProjects } from "@/data/projects";
import { siteConfig } from "@/lib/constants";
import { COPY, type Locale } from "./copy";
import { Motion } from "./Motion";

const MAIL = `mailto:${siteConfig.email}`;

/** Name and address of a featured project: its site, or its code when it has none. */
function project(slug: string) {
  const found = featuredProjects.find(({ featured }) => featured.slug === slug);
  if (!found) throw new Error(`No featured project "${slug}"`);
  return { title: found.title, href: found.demoUrl ?? found.sourceUrl };
}
const cata = project("cataclub");
const aso = project("aso");
const horno = project("elhornodelpinguino");
const gallery = project("vangogh");
const jarvis = project("jarvis");
const yolo = project("yololab");

/** A huge line, one word (or two that never part) in each span: the engine moves them one by one. */
function Words({ of }: { of: string[] }) {
  return of.map((words, i) => (
    <Fragment key={words}>
      {i ? " " : null}
      <span>{words}</span>
    </Fragment>
  ));
}

function Name({ of, status }: { of: { title: string }; status: string }) {
  return (
    <p className="name">
      {of.title} <i>{status}</i>
    </p>
  );
}

type ResultProps = { of: { title: string; href?: string }; status: string; link: string; note: string; children: ReactNode };

/** What the project does now, whose it is and where to see it, under its screen. */
function Result({ of, status, link, note, children }: ResultProps) {
  return (
    <div className="say strip">
      <p className="how">{children}</p>
      <Name of={of} status={status} />
      <a href={of.href}>{link}</a>
      <p className="note">{note}</p>
    </div>
  );
}

/** The home, in each language: his room over one night in Loja. All of it is here before any script; <Motion/> gives it the scroll. */
export function Home({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  preload("/loja/fonts/Anybody-latin-wdth-wght.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/room.bin.gz", { as: "fetch", crossOrigin: "anonymous" });
  for (const layer of ["far", "mid", "town", "near", "clouds"]) preload(`/wallpaper/${layer}.png`, { as: "image" });
  preload("/wallpaper/lights.json", { as: "fetch", crossOrigin: "anonymous" });

  return (
    <>
      <div className="top">
        <a className="lang" href={t.other.href} hrefLang={t.other.lang} lang={t.other.lang} aria-label={t.other.label}>{t.other.short}</a>
        <a className="contact" href={MAIL}>{t.write}</a>
      </div>
      <div id="stage" aria-hidden="true" />
      <main id="scenes">
        <section data-scene="room">
          <h1 className="big"><Words of={["ALEJANDRO", "PADILLA"]} /></h1>
          <div className="say first">
            <p className="role">{t.room.role}</p>
            <div className="pitch">
              <p className="how">{t.room.how}</p>
              <p className="free">{t.room.free[0]}<span className="one">{t.room.free[1]}</span>{t.room.free[2]}</p>
            </div>
          </div>
        </section>
        <section data-scene="ask">
          <h2 className="big"><Words of={t.ask.big} /></h2>
          <div className="say first">
            <p className="how">{t.ask.how}</p>
            <Name of={cata} status={t.live} />
          </div>
        </section>
        {t.floors.map(({ big, how, tech }, i) => (
          <section key={tech} data-scene={`f${i + 1}`}>
            <h3 className="big"><Words of={big} /></h3>
            <div className="say first">
              <p className="how">{how}</p>
              <p className="tech">{tech}</p>
            </div>
          </section>
        ))}
        <section data-scene="trophy">
          <p className="big" aria-hidden="true"><Words of={t.ask.big} /></p>
          <Result of={cata} status={t.live} link="cataclub.com" note={t.sample}>
            {t.cata}
          </Result>
        </section>
        <section data-scene="pennant">
          <h2 className="big"><Words of={t.pennant.big} /></h2>
          <div className="say first">
            <p className="how">{t.pennant.how}</p>
            <Name of={aso} status={t.live} />
          </div>
          <Result of={aso} status={t.live} link={t.site} note={t.sample}>
            {t.pennant.now}
          </Result>
        </section>
        <section data-scene="cake">
          <h2 className="big"><Words of={t.cake.big} /></h2>
          <div className="say first">
            <p className="how">{t.cake.how}</p>
            <Name of={horno} status={t.live} />
          </div>
          <Result of={horno} status={t.live} link={t.site} note={t.cake.note}>
            {t.cake.now}
          </Result>
        </section>
        <section data-scene="painting">
          <h2 className="big"><Words of={t.painting.big} /></h2>
          <div className="say first"><Name of={gallery} status={t.building} /></div>
          <Result of={gallery} status={t.building} link={t.painting.link} note={t.painting.note}>
            {t.painting.now}
          </Result>
        </section>
        <section data-scene="jarvis">
          <h2 className="big"><Words of={t.jarvis.big} /></h2>
          <div className="say first"><Name of={jarvis} status={t.building} /></div>
          <Result of={jarvis} status={t.building} link={t.source} note={t.sample}>
            {t.jarvis.now}
          </Result>
        </section>
        <section data-scene="cat">
          <h2 className="big"><Words of={t.cat.big} /></h2>
          <div className="say first"><Name of={yolo} status={t.code} /></div>
          <Result of={yolo} status={t.code} link={t.source} note={t.cat.note}>
            {t.cat.now}
          </Result>
        </section>
        <section data-scene="end">
          <h2 className="big"><Words of={t.end.big} /></h2>
          <div className="say first">
            <div className="pitch">
              <p className="how">{t.end.how}</p>
              <a className="write" href={MAIL}>{t.write}</a>
              <ul className="why">
                {t.end.why.map(([fact, rest]) => <li key={fact}><b>{fact}</b>{rest}</li>)}
              </ul>
              <p className="links">
                <a href={siteConfig.github}>GitHub</a>
                <a href={siteConfig.linkedin}>LinkedIn</a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <div id="track" aria-hidden="true" />
      <button className="cue" type="button" data-track="body.ready #track" data-more={t.cue[1]} aria-label={t.cue[2]}><span><b>{t.cue[0]}</b></span><i /></button>
      <Motion />
    </>
  );
}
