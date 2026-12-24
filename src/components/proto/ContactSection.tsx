"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FaLinkedinIn } from "react-icons/fa6";
import { SiGithub } from "react-icons/si";
import { Penguin } from "@/components/proto/Penguin";
import { useProtoContext } from "@/components/proto/ProtoContext";
import { CommandLine, uiCopy, useSectionReveals } from "@/components/proto/sections";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { siteConfig } from "@/lib/constants";
import { copy, type Locale } from "@/lib/i18n";

type Offer = { name: string; detail: string; proof?: { label: string; slug: string } };

const pitchCopy: Record<Locale, {
  title: string; lead: string; ask: string; offers: Offer[]; message: string; placeholder: string; send: string; note: string;
  next: string; steps: string[]; subject: (offer: string) => string; greeting: (offer: string) => string;
}> = {
  en: {
    title: "Let's build something that ships.",
    lead: "A sports club and a bakery in Loja already run on systems I built, live on their own domains. Yours can be next.",
    ask: "What do you need?",
    offers: [
      {
        name: "A system made for you",
        detail: "Members, payments, stock, attendance: what lives in notebooks and chats today, in one place.",
        proof: { label: "like Cata Club", slug: "cataclub" },
      },
      {
        name: "A site or shop you run yourself",
        detail: "With its own panel: you change products and texts without calling me.",
        proof: { label: "like El Horno del Pingüino", slug: "elhornodelpinguino" },
      },
      { name: "Another engineer on your team", detail: "Part-time or contract, remote, with US hours. FastAPI, Next.js and PostgreSQL." },
    ],
    message: "Tell me the problem",
    placeholder: "Today we do it in a spreadsheet and…",
    send: "Write to me",
    note: "Opens your mail with the message ready.",
    next: "What happens next",
    steps: ["I read your problem", "You get a read on scope and the first steps", "We agree on a first delivery"],
    subject: (offer) => `Project: ${offer}`,
    greeting: (offer) => `Hi Alejandro,\n\nI'm looking for: ${offer}.\n\n`,
  },
  es: {
    title: "Construyamos algo que llegue a producción.",
    lead: "Un club deportivo y una pastelería de Loja ya trabajan con sistemas que construí, en vivo y en su propio dominio. El próximo puede ser el tuyo.",
    ask: "¿Qué necesitas?",
    offers: [
      {
        name: "Un sistema a tu medida",
        detail: "Socios, pagos, inventario, asistencia: lo que hoy vive en cuadernos y chats, en un solo lugar.",
        proof: { label: "como Cata Club", slug: "cataclub" },
      },
      {
        name: "Un sitio o tienda que manejas tú",
        detail: "Con su propio panel: cambias productos y textos sin tener que llamarme.",
        proof: { label: "como El Horno del Pingüino", slug: "elhornodelpinguino" },
      },
      { name: "Otro ingeniero en tu equipo", detail: "Part-time o por contrato, remoto y en horario de EE. UU. FastAPI, Next.js y PostgreSQL." },
    ],
    message: "Cuéntame el problema",
    placeholder: "Hoy lo hacemos en una hoja de cálculo y…",
    send: "Escríbeme",
    note: "Se abre tu correo con el mensaje listo.",
    next: "Qué pasa después",
    steps: ["Leo tu problema", "Te respondo con el alcance y los primeros pasos", "Acordamos una primera entrega"],
    subject: (offer) => `Proyecto: ${offer}`,
    greeting: (offer) => `Hola Alejandro:\n\nBusco: ${offer.toLowerCase()}.\n\n`,
  },
};

/** Workspace 5: what he can do for the visitor, the proof, and a message half written. */
export function ContactSection({ locale }: { locale: Locale }) {
  const t = copy[locale].contact;
  const ui = uiCopy[locale];
  const pitch = pitchCopy[locale];
  const sectionRef = useSectionReveals(locale);
  const { openProject } = useProtoContext();
  const [choice, setChoice] = useState(0);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  // Clear the pending "copied ✓" reset when the section unmounts (locale
  // swap remounts the tree).
  useEffect(
    () => () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    },
    [],
  );

  const copyEmail = () => {
    navigator.clipboard
      ?.writeText(siteConfig.email)
      .then(() => {
        setCopied(true);
        if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        // Clipboard can be unavailable (permissions, insecure context): the
        // address stays on screen.
      });
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    const offer = pitch.offers[choice].name;
    const query = `subject=${encodeURIComponent(pitch.subject(offer))}&body=${encodeURIComponent(pitch.greeting(offer) + message)}`;
    window.location.href = `mailto:${siteConfig.email}?${query}`;
  };

  return (
    <section ref={sectionRef} id="contact" data-proto-section tabIndex={-1} className="workspace ws-contact">
      <div className="contact-stage" data-window>
        <TerminalWindow title={ui.contactTitle}>
          <div className="contact-body">
            <div className="contact-pitch">
              <Penguin locale={locale} mood="morning" className="contact-penguin" />
              <CommandLine cmd={ui.contactCmd} heading />
              <p className="contact-title">{pitch.title}</p>
              <p className="contact-lead">{pitch.lead}</p>
              <p className="contact-next">{pitch.next}</p>
              <ol>
                {pitch.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div className="contact-direct">
                <span>{siteConfig.email}</span>
                <button type="button" className="proto-chip-btn" onClick={copyEmail}>
                  {copied ? t.actions.copied : t.actions.copyEmail}
                </button>
                <a href={siteConfig.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <FaLinkedinIn aria-hidden="true" />
                </a>
                <a href={siteConfig.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <SiGithub aria-hidden="true" />
                </a>
              </div>
            </div>

            <form className="contact-form" onSubmit={send}>
              <fieldset>
                <legend>{pitch.ask}</legend>
                {pitch.offers.map(({ name, detail, proof }, index) => (
                  <div key={name} className="offer" data-chosen={index === choice ? "" : undefined}>
                    <label>
                      <input type="radio" name="offer" checked={index === choice} onChange={() => setChoice(index)} />
                      <strong>{name}</strong>
                      <span>{detail}</span>
                    </label>
                    {proof ? (
                      <button type="button" className="text-link" onClick={() => openProject(proof.slug)}>
                        {proof.label} →
                      </button>
                    ) : null}
                  </div>
                ))}
              </fieldset>
              <label className="contact-message">
                {pitch.message}
                <textarea rows={2} value={message} placeholder={pitch.placeholder} onChange={(event) => setMessage(event.target.value)} />
              </label>
              <div className="contact-send">
                <button type="submit" className="btn is-primary">
                  {pitch.send} →
                </button>
                <span>{pitch.note}</span>
              </div>
            </form>
          </div>
        </TerminalWindow>
      </div>
    </section>
  );
}
