import type { MediaAsset } from "./media";
import type { ServiceSlug } from "./services";

export const NAV = [
  { label: "Works", href: "/works" },
  { label: "Services", href: "/services" },
  { label: "Process", href: "/#process" },
  { label: "Studio", href: "/#studio" },
  { label: "About", href: "/about" },
];

/** About page — founder. Add the name to show it under the photo. */
export const FOUNDER = {
  name: "Dev Soni",
  role: "Founder, Kalastra Studio",
  photo: "/assets/founder.jpg",
};

/** Background video used on the splash screen and the hero (always muted). */
export const HERO_VIDEO = {
  src: "/media/hero.mp4",
  poster: "/media/hero-poster.jpg",
  /** seconds to skip on first play (the reel opens on black) */
  startAt: 2.4,
};

export const STATEMENT =
  "Experience every room in lifelike detail before a single brick is laid. We turn drawings into places where people can see their space with every detailed material, colour palette and design.";
export const STATEMENT_ACCENTS = new Set(["lifelike", "brick", "material,"]);

/* --------------------------------------------------------------------------
   Projects — images and videos are served from Cloudinary (see lib/media.ts).
   The starting portfolio is in lib/seed-projects.ts; manage it in /admin.
   -------------------------------------------------------------------------- */

export type ProjectImageSource = MediaAsset;

export type ProjectPhoto = {
  src: MediaAsset;
  caption: string;
  room?: string;
};

export type Project = {
  slug: string;
  name: string;
  /** Cloudinary folder holding this project's media, e.g. "D STUDIO/ZUNDAL RESIDENCY" */
  folder?: string;
  /** small tag on the card image */
  tag: string;
  /** right-hand meta on the card */
  meta: string;
  category: string;
  services?: ServiceSlug[];
  /** card aspect ratio on the homepage gallery */
  ar: "4/5" | "16/11" | "3/4";
  /** vertical offset of the card in the homepage gallery (px) */
  mt: number;
  /** always an image */
  cover: MediaAsset;
  lede: string;
  intro: string;
  body: string[];
  facts: { label: string; value: string }[];
  /** renders and walkthrough videos, in display order */
  gallery: ProjectPhoto[];
};

/** "15 VIEWS · 2 FILMS" */
export function mediaSummary(gallery: ProjectPhoto[]) {
  const films = gallery.filter(({ src }) => src.kind === "video").length;
  const views = gallery.length - films;
  const part = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  return [views && part(views, "VIEW", "VIEWS"), films && part(films, "FILM", "FILMS")].filter(Boolean).join(" · ");
}

/** Shown on the homepage "Clay to final" slider (the clay side is the same render, desaturated). */
export const CLAY_IMG: MediaAsset = { kind: "image", id: "01_14", width: 2560, height: 1705 };

export const STEPS = [
  { title: "Brief & drawings", time: "DAY 1", desc: "Send CAD, SketchUp or Revit files with references. We agree cameras, mood and deliverables." },
  { title: "Clay review", time: "DAY 2–3", desc: "Untextured views to approve massing, framing and composition before any detail is added." },
  { title: "Materials & light", time: "DAY 3–5", desc: "Textures, furniture, landscaping and lighting. One consolidated round of comments." },
  { title: "Final delivery", time: "DAY 5–7", desc: "Retouched 4K stills or graded video, delivered with print and social crops." },
];

/** Contact — all enquiry buttons open a WhatsApp chat with this number. */
export const PHONE = "+91 90810 79640";
export const WHATSAPP_URL = "https://wa.me/919081079640";
export const INSTAGRAM_URL = "https://www.instagram.com/kalastra.studio";
