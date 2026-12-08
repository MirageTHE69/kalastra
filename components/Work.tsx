"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, type FocusEvent } from "react";
import type { Project } from "@/lib/content";
import ProjectCard from "@/components/ProjectCard";
import { clamp01, delay, useFrame } from "@/lib/motion";

const STACKED = "(max-width: 759px), (prefers-reduced-motion: reduce)";

/** Pinned section whose track scrolls horizontally on desktop; stacks on mobile. */
export default function Work({ projects }: { projects: Project[] }) {
  const stacked = useRef(true);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const layout = useCallback(() => {
    const wk = section.current, tr = track.current;
    if (!wk || !tr) return;
    stacked.current = window.matchMedia(STACKED).matches;
    wk.style.height = stacked.current ? "auto" : `${tr.scrollWidth - window.innerWidth + window.innerHeight}px`;
    if (stacked.current) tr.style.transform = "none";
  }, []);

  useEffect(() => {
    const media = window.matchMedia(STACKED);
    layout();
    const t1 = window.setTimeout(layout, 60);
    const t2 = window.setTimeout(layout, 1200);
    window.addEventListener("resize", layout);
    window.addEventListener("load", layout);
    media.addEventListener("change", layout);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
      media.removeEventListener("change", layout);
    };
  }, [layout]);

  useFrame(() => {
    const wk = section.current, tr = track.current;
    if (!wk || !tr || stacked.current) return;
    const vh = window.innerHeight;
    const r = wk.getBoundingClientRect();
    const pr = clamp01(-r.top / Math.max(1, wk.offsetHeight - vh));
    tr.style.transform = `translate3d(${-pr * (tr.scrollWidth - window.innerWidth)}px,0,0)`;
    if (bar.current) bar.current.style.transform = `scaleX(${pr})`;
  });

  function showFocusedCard(event: FocusEvent<HTMLDivElement>) {
    if (!section.current || stacked.current || !event.target.matches(".proj:focus-visible, .proj-all:focus-visible")) return;
    const card = event.target.getBoundingClientRect();
    const viewport = window.innerWidth;
    if (card.left >= 0 && card.right <= viewport) return;

    const maxScroll = event.currentTarget.scrollWidth - viewport;
    const scroll = event.target.offsetLeft + card.width / 2 - viewport / 2;
    const start = window.scrollY + section.current.getBoundingClientRect().top;
    window.scrollTo(0, start + Math.max(0, Math.min(maxScroll, scroll)));
  }

  return (
    <section id="work" ref={section} className="work" data-screen-label="04 Selected Work">
      <div className="work-pin">
        <div ref={track} className="work-track" onFocus={showFocusedCard}>
          <div className="work-intro">
            <div data-rv="" className="eyebrow sage">03 — SELECTED WORK</div>
            <h2 className="work-h2">
              <span className="mask"><span data-rv="up">Places that</span></span>
              <span className="mask">
                <span data-rv="up" style={delay(0.1)}><em className="accent">don’t exist</em> yet.</span>
              </span>
            </h2>
            <p data-rv="" style={delay(0.2)} className="work-lede">
              Recent renders of homes and workplaces. Open a project to explore the details and see every view.
            </p>
          </div>

          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} featured />
          ))}

          <Link href="/works" className="proj-all">
            View all works
            <span className="diamond diamond--9" aria-hidden="true" />
          </Link>
        </div>

        <div className="work-bar" aria-hidden>
          <div ref={bar} />
        </div>
      </div>
    </section>
  );
}
