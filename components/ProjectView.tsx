"use client";

import Link from "next/link";
import { useRef } from "react";
import ProjectImage from "@/components/ProjectImage";
import ProjectVideo from "@/components/ProjectVideo";
import type { Project, ProjectPhoto } from "@/lib/content";
import { delay, useFrame } from "@/lib/motion";

export default function ProjectView({ project, next }: { project: Project; next: Project | null }) {
  const media = useRef<HTMLDivElement>(null);
  const gallery = new Map<string, ProjectPhoto[]>();
  const films = project.gallery.filter(({ src }) => src.kind === "video");
  const photos = project.gallery.filter(({ src }) => src.kind === "image");
  const coverCaption = photos.find(({ src }) => src.id === project.cover.id)?.caption ?? project.name;

  for (const photo of photos) {
    const room = photo.room ?? "";
    const group = gallery.get(room);
    if (group) group.push(photo);
    else gallery.set(room, [photo]);
  }

  useFrame(() => {
    const y = window.scrollY, vh = window.innerHeight;
    if (y > vh * 1.2 || !media.current) return;
    media.current.style.transform = `translate3d(0,${y * 0.35}px,0) scale(${1 + (y / vh) * 0.08})`;
  });

  return (
    <article className="pd">
      <section id="top" className="pd-hero">
        <div ref={media} className="pd-hero-media">
          <ProjectImage
            source={project.cover}
            alt={coverCaption}
            className="pd-hero-img"
            sizes="100vw"
            priority
          />
        </div>
        <div className="pd-hero-shade" />
        <div className="pd-hero-text">
          <Link href="/works" className="pd-back eyebrow" data-rv="">
            ← ALL WORKS
          </Link>
          <div className="eyebrow sage" data-rv="" style={delay(0.1)}>
            {project.category.toUpperCase()}
          </div>
          <h1 className="pd-title">
            <span className="mask"><span data-rv="up" style={delay(0.2)}>{project.name}</span></span>
          </h1>
          <p className="pd-lede" data-rv="" style={delay(0.35)}>{project.lede}</p>
        </div>
      </section>

      <dl className="pd-facts" aria-label="Project details">
        {project.facts.map((fact, index) => (
          <div key={fact.label} className="pd-fact" data-rv="" style={delay(index * 0.08)}>
            <dt className="pd-fact-label">{fact.label.toUpperCase()}</dt>
            <dd className="pd-fact-value">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <section className="pd-story grid12" aria-labelledby="pd-story-title">
        <h2 id="pd-story-title" className="eyebrow sage col-label pd-story-label" data-rv="">
          <span className="diamond diamond--6" aria-hidden="true" />
          THE PROJECT
        </h2>
        <div className="col-body pd-story-body">
          <p className="pd-intro" data-rv="">{project.intro}</p>
          {project.body.map((para) => (
            <p key={para} className="pd-para" data-rv="">{para}</p>
          ))}
        </div>
      </section>

      {films.length > 0 && <section id="walkthrough" className="pd-gallery pd-films" aria-labelledby="pd-films-title">
        <div className="pd-gallery-head" data-rv="">
          <h2 id="pd-films-title" className="h2">3D <em className="accent">walkthrough</em></h2>
          <span className="eyebrow sage">{films.length} {films.length === 1 ? "FILM" : "FILMS"}</span>
        </div>
        <div className="pd-gallery-grid">
          {films.map((film, index) => (
            <figure key={`${film.src.id}-${index}`}
              className={`pd-fig pd-film${film.src.height > film.src.width ? " pd-film--portrait" : ""}${films.length === 1 ? " pd-fig--full" : ""}`}>
              <div className="pd-photo" data-rv="clip">
                <ProjectVideo source={film.src} label={film.caption} />
              </div>
              <figcaption>{film.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>}

      {photos.length > 0 && <section id="gallery" className="pd-gallery" aria-labelledby="pd-gallery-title">
        <div className="pd-gallery-head" data-rv="">
          <h2 id="pd-gallery-title" className="h2">Project <em className="accent">gallery</em></h2>
          <span className="eyebrow sage">{photos.length} {photos.length === 1 ? "VIEW" : "VIEWS"}</span>
        </div>
        {Array.from(gallery, ([room, group]) => (
          <div className="pd-gallery-group" key={room}>
            {room && <h3 className="pd-gallery-room" data-rv="">{room}</h3>}
            <div className="pd-gallery-grid">
              {group.map((photo, index) => {
                const full = index === 0 && group.length % 2 === 1;

                return (
                  <figure key={`${photo.src.id}-${index}`} className={`pd-fig${full ? " pd-fig--full" : ""}`}>
                    <div className="pd-photo" data-rv="clip">
                      <ProjectImage
                        source={photo.src}
                        alt={photo.caption}
                        sizes={full ? "100vw" : "(max-width: 759px) 100vw, 50vw"}
                      />
                    </div>
                    <figcaption>{photo.caption}</figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        ))}
      </section>}

      {next && <section className="pd-next" aria-labelledby="pd-next-title">
        <h2 id="pd-next-title" className="eyebrow muted" data-rv="">NEXT PROJECT</h2>
        <Link href={`/work/${next.slug}`} className="pd-next-link" data-cursor="view">
          <span className="pd-next-name">
            <span className="mask"><span data-rv="up">{next.name}</span></span>
          </span>
          <span className="pd-next-media" data-rv="clip">
            <ProjectImage source={next.cover} alt="" sizes="(max-width: 759px) 100vw, 56vw" className="pd-next-img" />
            <span className="proj-tag">{next.tag}</span>
          </span>
        </Link>
      </section>}
    </article>
  );
}
