"use client";

import { useState } from "react";
import ProjectImage from "@/components/ProjectImage";
import { SERVICES } from "@/lib/content";

export default function Services() {
  const [active, setActive] = useState(0);

  return (
    <section id="services" className="services" data-screen-label="03 Services">
      <div className="sec-head">
        <h2 className="h2">
          <span className="mask mask--tight"><span data-rv="up">What we render</span></span>
        </h2>
        <div data-rv="" className="eyebrow muted">02 — SERVICES</div>
      </div>

      <div data-rv="clip" className="acc">
        {SERVICES.map((s, i) => (
          <div
            key={s.title}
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
                  {s.desc.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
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
