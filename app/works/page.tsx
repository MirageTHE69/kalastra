import type { Metadata } from "next";
import Contact from "@/components/Contact";
import Header from "@/components/Header";
import { Cursor, Grain, ScrollProgress } from "@/components/Overlays";
import ProjectCard from "@/components/ProjectCard";
import { publicProjects } from "@/lib/studio-store";
import { MotionProvider } from "@/lib/motion";
import { delay } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Works — Kalastra Studio",
  description: "Explore Kalastra Studio’s portfolio of architectural visualisations, from residential exteriors to home and workplace interiors.",
};

export const dynamic = "force-dynamic";

export default async function WorksPage() {
  const projects = await publicProjects();
  return (
    <MotionProvider>
      <div className="site">
        <Grain />
        <Cursor />
        <ScrollProgress />
        <Header />
        <main id="top">
          <div className="works">
            <section className="works-intro" aria-labelledby="works-title">
              <div>
                <span className="eyebrow sage works-label" data-rv="">
                  <span className="diamond diamond--6" aria-hidden="true" />
                  PORTFOLIO
                </span>
                <h1 id="works-title" className="works-title">
                  <span className="mask"><span data-rv="up"><em className="accent">Works</em></span></span>
                </h1>
              </div>
              <p className="works-lede" data-rv="" style={delay(0.15)}>
                Explore homes, offices and building exteriors through Kalastra Studio’s architectural renders.
                Each project includes a closer look at the spaces, materials and lighting.
              </p>
            </section>
            {!projects.length && <p className="works-lede">New work will be added here soon.</p>}
            <ul className="works-grid" aria-label="All projects">
              {projects.map((project, index) => (
                <li key={project.slug} data-rv="" style={delay(index % 2 * 0.12)}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          </div>
          <Contact />
        </main>
      </div>
    </MotionProvider>
  );
}
