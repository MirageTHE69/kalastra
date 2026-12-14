"use client";

import { useState } from "react";
import Link from "next/link";
import ProjectImage from "@/components/ProjectImage";
import { SERVICES, serviceHref } from "@/lib/services";

export default function Services() {
  const [active, setActive] = useState(0);

  return (
    <section id="services" className="services" data-screen-label="03 Services">
      <div className="sec-head">
        <h2 className="h2">
          <span className="mask mask--tight"><span data-rv="up">What we render</span></span>
        </h2>
        <Link href="/services" className="service-link" data-rv="">All services <span aria-hidden="true">↗</span></Link>
      </div>

      <div data-rv="clip" className="acc">
        {SERVICES.map((s, i) => (
          <div
            key={s.slug}
            className={`acc-item${active === i ? " is-active" : ""}`}
            onMouseEnter={() => setActive(i)}
          >
            <ProjectImage source={s.image} className="acc-img" alt="" sizes="(max-width: 959px) 100vw, 65vw" />
            <div className="acc-shade" aria-hidden="true" />
            <div className="acc-num" aria-hidden="true">0{i + 1}</div>
            <div className="acc-body">
              <h3 id={`service-title-${i}`} className="acc-title">{s.title}</h3>
              <div id={`service-description-${i}`} className="acc-desc-wrap" aria-hidden={active !== i}>
                <div className="acc-desc">
                  <p>{s.summary}</p>
                  {active === i && (
                    <Link href={serviceHref(s.slug)} className="service-link acc-details" aria-label={`Explore ${s.title}`}>
                      Explore service <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="acc-trigger"
              aria-labelledby={`service-title-${i}`}
              aria-controls={`service-description-${i}`}
              aria-expanded={active === i}
              onClick={() => setActive(i)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
