import type { Metadata } from "next";
import Link from "next/link";
import ProjectImage from "@/components/ProjectImage";
import { SERVICES, serviceHref } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services — Kalastra Studio",
  description: "Explore Kalastra Studio’s exterior renders, interior renders and 3D walkthroughs for architecture and design.",
};

export default function ServicesPage() {
  return (
    <div className="service-page">
      <div className="service-shell">
        <section className="service-index-intro" aria-labelledby="services-title">
          <div>
            <p className="eyebrow sage service-kicker">Architectural visualisation</p>
            <h1 id="services-title" className="service-title"><em className="accent">Services</em></h1>
          </div>
          <p className="service-lede">See how a building sits on its site, how a room comes together, or how it feels to move through the design before it’s built.</p>
        </section>

        <ul className="service-catalogue">
          {SERVICES.map((service) => (
            <li key={service.slug}>
              <Link href={serviceHref(service.slug)} className="service-tile">
                <div className="service-tile-media">
                  <ProjectImage source={service.image} alt="" sizes="(max-width: 759px) 100vw, 33vw" />
                </div>
                <div className="service-tile-copy">
                  <div className="service-tile-heading">
                    <h2>{service.title}</h2>
                    <span className="service-arrow" aria-hidden="true">↗</span>
                  </div>
                  <p>{service.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
