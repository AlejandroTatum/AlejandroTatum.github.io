import { Fragment, type ReactNode } from "react";
import { preload } from "react-dom";
import { Motion } from "@/components/loja/Motion";
import { featuredProjects } from "@/data/projects";
import { siteConfig } from "@/lib/constants";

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

/** The home: his room over one day in Loja. All of it is here before any script; <Motion/> gives it the scroll. */
export default function LojaPage() {
  preload("/loja/fonts/Anybody-latin-wdth-wght.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/room.bin.gz", { as: "fetch", crossOrigin: "anonymous" });

  return (
    <>
      <a className="contact" href={MAIL}>Escríbeme</a>
      <div id="stage" aria-hidden="true" />
      <main id="scenes">
        <section data-scene="room">
          <h1 className="big"><Words of={["ALEJANDRO", "PADILLA"]} /></h1>
          <div className="say first">
            <p className="role">Desarrollador Full-Stack</p>
            <div className="pitch">
              <p className="how">De un problema de negocio a un sistema en producción.</p>
              <p className="free">Disponible en remoto, <span className="one">part-time</span> o por contrato.</p>
            </div>
          </div>
        </section>
        <section data-scene="ask">
          <h2 className="big"><Words of={["¿QUIÉN", "PAGÓ?"]} /></h2>
          <div className="say first">
            <p className="how">Antes, todo estaba en un cuaderno y en Excel.</p>
            <Name of={cata} status="En vivo" />
          </div>
        </section>
        <section data-scene="f1">
          <h3 className="big"><Words of={["LLEGA", "UN PAGO"]} /></h3>
          <div className="say first">
            <p className="how">Se registra en el portal con su comprobante.</p>
            <p className="tech">Next.js</p>
          </div>
        </section>
        <section data-scene="f2">
          <h3 className="big"><Words of={["SE", "REVISA"]} /></h3>
          <div className="say first">
            <p className="how">El personal lo valida antes de darlo por bueno.</p>
            <p className="tech">FastAPI</p>
          </div>
        </section>
        <section data-scene="f3">
          <h3 className="big"><Words of={["AVISA", "SOLO"]} /></h3>
          <div className="say first">
            <p className="how">Los recordatorios de pago salen sin que nadie los escriba.</p>
            <p className="tech">Celery y Redis</p>
          </div>
        </section>
        <section data-scene="trophy">
          <p className="big" aria-hidden="true"><Words of={["¿QUIÉN", "PAGÓ?"]} /></p>
          <Result of={cata} status="En vivo" link="cataclub.com" note="Pantalla recreada con datos de ejemplo">
            Ahora, pagos, asistencia y ranking en un solo sistema.
          </Result>
        </section>
        <section data-scene="pennant">
          <h2 className="big"><Words of={["¿QUIÉNES", "SOMOS?"]} /></h2>
          <div className="say first">
            <p className="how">Había que darle identidad a una carrera.</p>
            <Name of={aso} status="En vivo" />
          </div>
          <Result of={aso} status="En vivo" link="Ver el sitio" note="Pantalla recreada con datos de ejemplo">
            Ahora tiene un sitio propio que la directiva publica sin tocar código.
          </Result>
        </section>
        <section data-scene="cake">
          <h2 className="big"><Words of={["¿CÓMO TE", "RECUERDAN?"]} /></h2>
          <div className="say first">
            <p className="how">Es mi negocio y quería darle identidad a la marca.</p>
            <Name of={horno} status="En vivo" />
          </div>
          <Result of={horno} status="En vivo" link="Ver el sitio" note="Panel recreado con datos de ejemplo; la portada es la real">
            Ahora tiene un sitio propio, y cada sabor nuevo sale ahí.
          </Result>
        </section>
        <section data-scene="painting">
          <h2 className="big"><Words of={["SOLO", "HAY UNA"]} /></h2>
          <div className="say first"><Name of={gallery} status="En desarrollo" /></div>
          <Result of={gallery} status="En desarrollo" link="Ver la vista previa" note="Pantalla recreada de su vista previa">
            Una vitrina para obras únicas; cada compra se acuerda con la artista.
          </Result>
        </section>
        <section data-scene="jarvis">
          <h2 className="big"><Words of={["¿Y SIN", "MANOS?"]} /></h2>
          <div className="say first"><Name of={jarvis} status="En desarrollo" /></div>
          <Result of={jarvis} status="En desarrollo" link="Ver el código" note="Pantalla recreada con datos de ejemplo">
            Un asistente de voz para la PC, hecho en equipo.
          </Result>
        </section>
        <section data-scene="cat">
          <h2 className="big"><Words of={["¿CUÁL ES", "MÁS RÁPIDO?"]} /></h2>
          <div className="say first"><Name of={yolo} status="Código público" /></div>
          <Result of={yolo} status="Código público" link="Ver el código" note="Tiempos de su propio benchmark, medidos en CPU">
            Tres detectores, la misma imagen y el tiempo de cada uno.
          </Result>
        </section>
        <section data-scene="end">
          <h2 className="big"><Words of={["¿QUÉ", "PROBLEMA", "TIENES?"]} /></h2>
          <div className="say first">
            <div className="pitch">
              <p className="how">Cuéntamelo y te respondo con el alcance y los primeros pasos.</p>
              <a className="write" href={MAIL}>Escríbeme</a>
              <ul className="why">
                <li><b>Tres sistemas en vivo:</b> Cata Club, El Horno y ASO.</li>
                <li><b>Alcance claro</b> y entregas cortas.</li>
                <li><b>Remoto,</b> con horas en común con EE. UU.</li>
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
      <Motion />
    </>
  );
}
