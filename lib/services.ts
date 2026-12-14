import type { Project, ProjectImageSource } from "./content";

type Service = {
  slug: string;
  title: string;
  summary: string;
  overview: string;
  image: ProjectImageSource;
  imageAlt: string;
  deliverables: { title: string; description: string }[];
  process: { title: string; description: string }[];
};

export const SERVICES = [
  {
    slug: "exterior-renders",
    title: "Exterior Renders",
    summary: "Photoreal views that show how a building sits on its site, from street-level perspectives to aerial views.",
    overview: "See how the façade, planting and surrounding streets work together before construction. We build from your drawings and material references, then frame the views around what your audience needs to see, from the approach to a private home to the scale of a larger development.",
    image: { src: "/projects/vasava-residence/daylight.webp", width: 1579, height: 996 },
    imageAlt: "Praful Vasava Residence with terracotta cladding and planted balconies in daylight",
    deliverables: [
      { title: "Street-level perspectives", description: "Eye-level views of the façade, entrance and approach, with materials and site context in frame." },
      { title: "Aerial and masterplan views", description: "Higher viewpoints that explain the layout, landscaping and relationship between buildings." },
      { title: "Daylight and dusk studies", description: "Lighting options that show how the architecture reads in natural light and after dark." },
    ],
    process: [
      { title: "Share plans and elevations", description: "Send your site plan, drawings or 3D model, along with façade finishes and landscape references." },
      { title: "Review the camera views", description: "Review untextured previews to confirm the building’s form, framing and surroundings." },
      { title: "Approve materials and lighting", description: "Review the rendered views before delivery of the agreed high-resolution stills." },
    ],
  },
  {
    slug: "interior-renders",
    title: "Interior Renders",
    summary: "Lifelike images that make layouts, finishes and lighting easy to review before a room is built.",
    overview: "From homes to workplaces, we show how a room feels at eye level and how it connects to the spaces around it. The renders bring together the specified joinery, fabrics, furnishings and lighting so you can explain a design and make decisions with your client.",
    image: { src: "/projects/zundal/living-room.webp", width: 1535, height: 1024 },
    imageAlt: "Zundal living room with layered lighting and warm timber finishes",
    deliverables: [
      { title: "Room and layout views", description: "Wide views that show furniture placement, circulation and connections between spaces." },
      { title: "Material and joinery details", description: "Closer views of cabinetry, texture and fixtures where those details matter to the design." },
      { title: "Lighting and finish options", description: "Agreed variations to compare finishes, daylight and artificial lighting before sign-off." },
    ],
    process: [
      { title: "Share the interior brief", description: "Send plans, elevations, finish schedules and furniture or lighting references." },
      { title: "Review layout and framing", description: "Check furniture placement, sightlines and camera angles in untextured previews." },
      { title: "Review finishes and receive stills", description: "Confirm materials, styling and light before we prepare the final high-resolution images." },
    ],
  },
  {
    slug: "3d-walkthroughs",
    title: "3D Walkthroughs",
    summary: "Animated tours that show the route through a space, from the first approach to the rooms inside.",
    overview: "A walkthrough shows how spaces unfold over time. We plan the route around the moments you want viewers to notice, then use camera movement, lighting and editing to make the layout legible in a presentation or launch film.",
    image: { src: "/projects/pritesh-patels-home/living-room.webp", width: 2000, height: 1334 },
    imageAlt: "Interior rendering of a living room opening onto a dining area and kitchen",
    deliverables: [
      { title: "Shot plan and camera route", description: "A sequence of viewpoints covering entrances, transitions and the details that tell the story." },
      { title: "Animated preview", description: "A preview for reviewing camera movement, shot order and pacing before final rendering." },
      { title: "Edited walkthrough film", description: "A colour-graded video with agreed sound treatment and export formats for your presentation or campaign." },
    ],
    process: [
      { title: "Define the audience and route", description: "Share drawings or a model and tell us where the film will be shown and what it needs to communicate." },
      { title: "Review movement and pacing", description: "Check the route and timing in a preview, then review representative frames for materials and lighting." },
      { title: "Render and edit the film", description: "Once the sequence is approved, we render the shots and deliver the finished edit." },
    ],
  },
] as const satisfies readonly Service[];

export type ServiceSlug = (typeof SERVICES)[number]["slug"];

export function serviceHref(slug: ServiceSlug) {
  return `/services/${slug}`;
}

const legacyServiceLabels: Record<ServiceSlug, RegExp> = {
  "exterior-renders": /\bexteriors?\b/i,
  "interior-renders": /\binteriors?\b/i,
  "3d-walkthroughs": /\bwalk[\s-]?throughs?\b/i,
};

export function projectServices(project: Project): readonly ServiceSlug[] {
  if (project.services) return project.services;

  // Existing projects record their scope as text and may predate service assignments.
  const labels = [
    project.category,
    project.tag,
    ...project.facts
      .filter(({ label }) => /^(scope|deliverables)$/i.test(label.trim()))
      .map(({ value }) => value),
  ];
  return SERVICES
    .map(({ slug }) => slug)
    .filter((slug) => labels.some((label) => legacyServiceLabels[slug].test(label)));
}
