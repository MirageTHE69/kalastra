import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectCard from "@/components/ProjectCard";
import ProjectImage from "@/components/ProjectImage";
import ProjectVideo from "@/components/ProjectVideo";
import { SERVICES, projectServices, serviceHref } from "@/lib/services";
import { publicProjects } from "@/lib/studio-store";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES.find((item) => item.slug === slug);
  if (!service) return {};

  return {
    title: `${service.title} — Kalastra Studio`,
    description: service.summary,
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = SERVICES.find((item) => item.slug === slug);
  if (!service) notFound();

  const projects = (await publicProjects()).filter((project) => projectServices(project).includes(service.slug));
  const films = service.slug === "3d-walkthroughs"
    ? projects.flatMap((project) => project.gallery
      .filter(({ src }) => src.kind === "video")
      .map((film) => ({ ...film, project })))
    : [];

  return (
    <div className="service-page">
      <div className="service-shell">
        <section className="service-hero" aria-labelledby="service-title">
          <div className="service-hero-copy">
            <Link href="/services" className="service-link"><span aria-hidden="true">←</span> All services</Link>
            <h1 id="service-title" className="service-title service-title--detail">{service.title}</h1>
            <p className="service-lede">{service.summary}</p>
            <div className="service-actions">
              <a href="#quote" className="btn-pill">Discuss your project <span className="diamond diamond--7" aria-hidden="true" /></a>
              {projects.length > 0 && <a href="#service-projects" className="service-link">View projects <span aria-hidden="true">↓</span></a>}
            </div>
          </div>
          <div className="service-hero-media">
            {service.image.kind === "video"
              ? <ProjectVideo ambient source={service.image} label={service.imageAlt} />
              : <ProjectImage priority source={service.image} alt={service.imageAlt} sizes="(max-width: 959px) 100vw, 56vw" />}
          </div>
        </section>

        <section className="service-section service-scope" aria-labelledby="service-scope-title">
          <div>
            <h2 id="service-scope-title" className="h2">What you get</h2>
            <p className="service-lede">{service.overview}</p>
          </div>
          <ul className="service-deliverables">
            {service.deliverables.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </li>
            ))}
          </ul>
        </section>

        {films.length > 0 && (
          <section className="service-section" aria-labelledby="service-films-title">
            <div className="service-section-heading">
              <h2 id="service-films-title" className="h2">Walkthrough films</h2>
            </div>
            <ul className="service-films">
              {films.map((film, index) => (
                <li key={`${film.src.id}-${index}`} className={film.src.height > film.src.width ? "service-film--portrait" : undefined}>
                  <div className="service-film-media">
                    <ProjectVideo source={film.src} label={`${film.project.name}: ${film.caption}`} />
                  </div>
                  <p>
                    <Link href={`/work/${film.project.slug}#walkthrough`} className="service-link">{film.project.name} <span aria-hidden="true">↗</span></Link>
                    <span>{film.caption}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="service-projects" className="service-section" aria-labelledby="service-projects-title">
          <div className="service-section-heading">
            <h2 id="service-projects-title" className="h2">Projects</h2>
            <Link href="/works" className="service-link">All work <span aria-hidden="true">↗</span></Link>
          </div>
          {projects.length > 0 ? (
            <ul className="works-grid">
              {projects.map((project) => (
                <li key={project.slug}><ProjectCard project={project} /></li>
              ))}
            </ul>
          ) : (
            <div className="service-empty">
              <p>Examples for this service aren’t in our online portfolio yet.</p>
              <a href="#quote" className="service-link">Ask about this service <span aria-hidden="true">↓</span></a>
            </div>
          )}
        </section>

        <section className="service-section" aria-labelledby="service-process-title">
          <h2 id="service-process-title" className="h2">How we work</h2>
          <ol className="service-steps">
            {service.process.map((step, index) => (
              <li key={step.title}>
                <span className="eyebrow sage" aria-hidden="true">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <nav className="service-section service-related" aria-labelledby="service-related-title">
          <h2 id="service-related-title" className="h2">Other services</h2>
          <ul>
            {SERVICES.filter((item) => item.slug !== service.slug).map((item) => (
              <li key={item.slug}>
                <Link href={serviceHref(item.slug)}>{item.title}<span className="service-arrow" aria-hidden="true">↗</span></Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
