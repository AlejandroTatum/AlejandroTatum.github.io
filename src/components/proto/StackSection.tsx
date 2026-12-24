"use client";

import { useRef, useState } from "react";
import { FiTerminal, FiZap } from "react-icons/fi";
import { useProtoContext } from "@/components/proto/ProtoContext";
import { CommandLine, STACK_ICONS, STACK_TREE, uiCopy, useSectionReveals } from "@/components/proto/sections";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { featuredProjects } from "@/data/projects";
import type { Locale } from "@/lib/i18n";

/** Opens on the branch with the most client work behind it. */
const FIRST = Math.max(0, STACK_TREE.findIndex(({ slug }) => slug === "backend"));

/** Featured projects that list one of these technologies among their tags. */
function usedIn(items: string[]) {
  return featuredProjects.filter(({ tags }) => tags.some((tag) => items.some((item) => tag === item || item.includes(tag))));
}

/**
 * Workspace 2: the stack in a three pane file manager. One branch is open at a
 * time, with what it holds and the projects where it is in use.
 */
export function StackSection({ locale }: { locale: Locale }) {
  const ui = uiCopy[locale];
  const sectionRef = useSectionReveals(locale);
  const { openProject } = useProtoContext();
  const [open, setOpen] = useState(FIRST);
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const branch = STACK_TREE[open];
  const projects = usedIn(branch.items);

  const move = (event: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (open + step + STACK_TREE.length) % STACK_TREE.length;
    setOpen(next);
    tabsRef.current[next]?.focus();
  };

  return (
    <section ref={sectionRef} id="stack" data-proto-section tabIndex={-1} className="workspace ws-stack">
      <TerminalWindow title={`~/stack/${branch.slug}`} animated>
        <div className="tui-body">
          <CommandLine cmd={ui.stackCmd} comment={ui.stackComment} heading />
          <div className="yazi">
            <div className="yazi-tree" role="tablist" aria-orientation="vertical" aria-label={ui.stackTitle} onKeyDown={move}>
              {STACK_TREE.map((group, index) => (
                <button
                  key={group.slug}
                  ref={(el) => {
                    tabsRef.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`stack-tab-${group.slug}`}
                  aria-selected={index === open}
                  aria-controls="stack-panel"
                  tabIndex={index === open ? 0 : -1}
                  onClick={() => setOpen(index)}
                >
                  {group.slug}
                  <span aria-hidden="true">{group.items.length}</span>
                </button>
              ))}
            </div>
            <div
              key={branch.slug}
              className="yazi-open"
              role="tabpanel"
              id="stack-panel"
              aria-labelledby={`stack-tab-${branch.slug}`}
            >
              <ul className="yazi-items">
                {branch.items.map((item, index) => {
                  const Icon = STACK_ICONS[item] ?? FiTerminal;
                  return (
                    <li key={item} style={{ animationDelay: `${index * 35}ms` }}>
                      <Icon aria-hidden="true" />
                      {item}
                    </li>
                  );
                })}
              </ul>
              <div className="yazi-preview">
                <p className="yazi-about">{branch.subtitle[locale]}</p>
                {projects.length > 0 ? (
                  <>
                    <p className="yazi-used">{ui.stackUsedIn}</p>
                    <ul>
                      {projects.map(({ title, featured }) => (
                        <li key={title}>
                          <button type="button" className="text-link" onClick={() => openProject(featured.slug)}>
                            {title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            </div>
          </div>
          <p className="stack-core">
            <FiZap aria-hidden="true" />
            <strong>{ui.gentleName}</strong> <span>{ui.gentleComment}</span>
          </p>
        </div>
      </TerminalWindow>
    </section>
  );
}
