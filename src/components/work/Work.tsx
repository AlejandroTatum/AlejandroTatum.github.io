import type { CSSProperties } from "react";
import { featuredProjects } from "@/data/projects";
import { siteConfig } from "@/lib/constants";
import { COPY, type Locale } from "./copy";

const CV = "/cv/Alejandro_Padilla_CV.pdf";

function project(slug: string) {
  const found = featuredProjects.find(({ featured }) => featured.slug === slug);
  if (!found?.demoUrl) throw new Error(`No live project "${slug}"`);
  return { title: found.title, href: found.demoUrl };
}

function Shot({ image, alt, sizes, first, phone }: { image: string; alt: string; sizes: string; first?: boolean; phone?: string }) {
  return (
    <a className="shot" href={`/work/${image}-1680.webp`}>
      <picture>
        {phone && <source media="(max-width: 900px)" srcSet={`/work/${phone}-780.webp`} width={780} height={1688} />}
        <img
          src={`/work/${image}-900.webp`}
          srcSet={`/work/${image}-900.webp 900w, /work/${image}-1680.webp 1680w`}
          sizes={`(max-width: 900px) calc(100vw - 40px), ${sizes}`}
          width={1440}
          height={900}
          alt={alt}
          loading={first ? "eager" : "lazy"}
        />
      </picture>
    </a>
  );
}

export function Work({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const mail = <a href={`mailto:${siteConfig.email}`}>{t.mail}</a>;
  const cv = <a className="cv" href={CV}>{t.cv}</a>;
  return (
    <div className="w">
      <nav className="bar">
        <a href={t.home.href}>{t.home.label}</a>
        <a href={t.other.href} lang={t.other.lang} hrefLang={t.other.lang}>{t.other.label}</a>
      </nav>
      <main>
        <header className="intro">
          <div>
            <h1>{siteConfig.name}</h1>
            <p>{t.intro}</p>
            <p className="free">{t.free}</p>
          </div>
          <div className="links">
            {cv}
            {mail}
            <a href={siteConfig.github}>GitHub</a>
            <a href={siteConfig.linkedin}>LinkedIn</a>
          </div>
        </header>

        {t.cases.map((c, i) => {
          const { title, href } = project(c.slug);
          return (
            <article className="case" id={c.slug} key={c.slug}>
              <div className="top">
                <Shot image={c.image} alt={c.alt} sizes="670px" first={i === 0} />
                <div>
                  <h2>{title}</h2>
                  <p className="state">{c.state} · <a href={href}>{c.link ?? new URL(href).hostname}</a></p>
                  <p className="problem">{c.problem}</p>
                  <p className="part">{c.part}</p>
                  <p className="tech">{c.tech}</p>
                </div>
              </div>
              {c.modules && (
                <div className="modules">
                  {c.modules.map((m, n) => (
                    <div className="module" style={{ "--n": n + 1 } as CSSProperties} key={m.image}>
                      <Shot image={m.image} alt={m.alt} phone={m.phone} sizes="810px" />
                      <div className="what">
                        <h3>{m.name}</h3>
                        <p>{m.does}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {c.pair && (
                <div className="pair">
                  {c.pair.map((m) => (
                    <figure key={m.image}>
                      <Shot image={m.image} alt={m.alt} sizes="584px" />
                      <figcaption><h3>{m.name}</h3><p>{m.does}</p></figcaption>
                    </figure>
                  ))}
                </div>
              )}
              {c.note && <p className="note">{c.note}</p>}
              <ol className="flow" aria-label={c.flowLabel}>
                {c.flow.map((s) => (
                  <li className={s.alone ? "alone" : undefined} key={s.name}>{s.name}<span>{s.does}</span></li>
                ))}
              </ol>
              <div className="more">
                {c.more.map((d, n) => (
                  <details open={i === 0 && n === 0} key={d.title}>
                    <summary>{d.title}</summary>
                    <p>{d.text}</p>
                  </details>
                ))}
              </div>
            </article>
          );
        })}

        <section className="about">
          <h2>{t.about.title}</h2>
          <dl>
            {t.about.items.map((a) => (
              <div key={a.name}>
                <dt>{a.name}{a.when && <span>{a.when}</span>}</dt>
                <dd>{a.text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="end">
          <h2>{t.end}</h2>
          <div className="links">{cv}{mail}</div>
        </section>
      </main>
    </div>
  );
}
