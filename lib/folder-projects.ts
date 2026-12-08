import type { Project, ProjectPhoto } from "./content";

type LocalProject = Omit<Project, "cover" | "meta" | "gallery">;

function withPhotos(
  project: LocalProject,
  photos: [file: string, width: number, height: number, caption: string, room?: string][],
): Project {
  const gallery: ProjectPhoto[] = photos.map(([file, width, height, caption, room]) => ({
    src: { src: `/projects/${project.slug}/${file}.webp`, width, height },
    caption,
    room,
  }));

  return {
    ...project,
    cover: gallery[0].src,
    meta: `${gallery.length} VIEWS`,
    gallery,
  };
}

export const FOLDER_PROJECTS = [
  withPhotos({
    slug: "pritesh-patels-home",
    name: "Pritesh Patel’s Home",
    tag: "INTERIOR · RESIDENCE",
    category: "Interior visualisation",
    ar: "16/11",
    mt: 0,
    lede: "Warm light and a recurring palette of sage, cream and timber connect the ground floor with three distinct bedrooms.",
    intro: "On the ground floor, lines of warm light trace the ceiling and frame the view from the living room through to the kitchen. Rust-coloured seating picks up the warmth of the timber, while sage dining chairs carry the kitchen’s colour into the living space.",
    body: [
      "The bedrooms give that shared palette more range. One pairs a sage bedspread with a window-side desk. The daughter’s bedroom uses blue upholstery, illustrated prints and a round mirror to distinguish the bed wall from the full-height storage beside it.",
      "In the parents’ bedroom, soft neutrals, built-in cabinetry and a lit display niche keep the emphasis on the textures. Wider angles show how each room is laid out, while closer views pick out the joinery, bedside lighting and fabrics.",
    ],
    facts: [
      { label: "Type", value: "Private residence" },
      { label: "Scope", value: "Interior visualisation" },
      { label: "Spaces", value: "Ground floor and three bedrooms" },
      { label: "Gallery", value: "15 renders" },
    ],
  }, [
    ["living-room", 2000, 1334, "Living room looking towards the kitchen", "Ground floor"],
    ["dining-room", 2000, 1334, "Sage dining chairs and a view back towards the living room", "Ground floor"],
    ["kitchen-and-dining", 2000, 1334, "Kitchen and dining area framed by fluted panelling", "Ground floor"],
    ["kitchen", 2000, 1334, "Kitchen with pale cabinetry and a sage backsplash", "Ground floor"],
    ["hallway-storage", 2000, 1334, "Hallway storage with arched panel detailing", "Ground floor"],
    ["vanity", 1125, 2000, "Vanity with a backlit arched mirror", "Ground floor"],
    ["bedroom-front", 2000, 1332, "Sage bedding against a warm, illuminated headboard wall", "Bedroom"],
    ["bedroom-desk", 2000, 1332, "Window-side desk and full-height wardrobe", "Bedroom"],
    ["bedroom-detail", 2000, 1332, "Upholstered headboard, pillows and bedside joinery", "Bedroom"],
    ["daughter-bedroom", 2000, 1332, "Blue upholstered bed, illustrated prints and round mirror", "Daughter’s bedroom"],
    ["daughter-bedroom-corner", 2000, 1331, "Corner view showing the bed wall and wardrobes", "Daughter’s bedroom"],
    ["daughter-bedside", 2000, 1334, "Bedside pendant and botanical artwork", "Daughter’s bedroom"],
    ["daughter-wardrobe", 2000, 1334, "Wardrobe with dark handles and a lit display niche", "Daughter’s bedroom"],
    ["parents-bedroom", 2000, 1331, "Neutral bed wall with pendant and recessed shelving", "Parents’ bedroom"],
    ["parents-bedroom-corner", 2000, 1332, "Side view of the fitted wardrobe and open shelving", "Parents’ bedroom"],
  ]),
  withPhotos({
    slug: "vasava-residence",
    name: "Praful Vasava Residence",
    tag: "EXTERIOR · RESIDENCE",
    category: "Exterior visualisation",
    ar: "16/11",
    mt: 72,
    lede: "A terracotta-framed home shown from the street in daylight and at dusk.",
    intro: "A broad terracotta frame wraps the upper floor, setting its recessed glazing and pale central wall apart from the sheltered ground floor. Planting along the balcony and roofline carries the surrounding greenery up the façade.",
    body: [
      "The daylight view makes the façade’s layers easy to read, from the pale vertical surfaces to the depth of the entry. At dusk, warm light picks out the front rooms and garden, and reflections in the wet driveway bring those details into the foreground.",
    ],
    facts: [
      { label: "Type", value: "Private residence" },
      { label: "Scope", value: "Exterior visualisation" },
      { label: "Viewpoint", value: "Front elevation" },
      { label: "Lighting", value: "Daylight and dusk" },
    ],
  }, [
    ["dusk", 1536, 1024, "Front elevation at dusk with warm lighting and driveway reflections"],
    ["daylight", 1579, 996, "Front elevation in daylight with terracotta cladding and planted balconies"],
  ]),
  withPhotos({
    slug: "harshs-office",
    name: "Harsh’s Office",
    tag: "INTERIOR · WORKSPACE",
    category: "Commercial interior visualisation",
    ar: "16/11",
    mt: -48,
    lede: "A compact office with black-framed glazing, warm timber desktops and a relaxed seating area.",
    intro: "The office opens with greenery against a crisp glazed frontage. Inside, the same black frames reappear alongside timber work surfaces, pale walls and a few bold pieces of graphic art.",
    body: [
      "The wide views show how the working area and lounge share the room. A low sofa and round table sit to one side of the desks, while sculptural pendant lighting and a line drawing across the back wall give the workspace its own visual focus.",
      "A closer view of the desk brings the finish palette into focus, with timber grain, black mesh seating and planting seen together at eye level.",
    ],
    facts: [
      { label: "Type", value: "Office interior" },
      { label: "Scope", value: "Commercial interior visualisation" },
      { label: "Spaces", value: "Entrance, workstations and lounge" },
      { label: "Gallery", value: "5 renders" },
    ],
  }, [
    ["lounge", 2000, 1331, "Lounge and workstation beneath sculptural pendant lighting"],
    ["entrance", 2000, 1331, "Glazed office entrance with a row of planters"],
    ["workstations", 2000, 1331, "Workstations with graphic art and black-framed glazing"],
    ["desk-detail", 2000, 1332, "Timber desktop, mesh chair and planting"],
    ["office-overview", 2000, 1331, "Wide view of the shared workspace and seating"],
  ]),
  withPhotos({
    slug: "zundal",
    name: "Zundal",
    tag: "INTERIOR · RESIDENCE",
    category: "Interior visualisation",
    ar: "16/11",
    mt: 64,
    lede: "Olive upholstery, blush textiles and warm light give each room a distinct character.",
    intro: "Zundal’s living room pairs sculptural olive chairs with pale wall mouldings and warm lighting. The kitchen carries the green into its cabinetry, where illuminated shelves and botanical prints give the narrow room depth.",
    body: [
      "The two bedrooms develop different palettes. Blush upholstery and patterned wall panels soften one, while a dark green headboard wall and woven bed frame anchor the other. Figures are included in the renders to give a sense of scale beside the furniture and windows.",
    ],
    facts: [
      { label: "Type", value: "Residential interior" },
      { label: "Scope", value: "Interior visualisation" },
      { label: "Spaces", value: "Living room, kitchen and bedrooms" },
      { label: "Gallery", value: "4 renders" },
    ],
  }, [
    ["living-room", 1535, 1024, "Living room with sculptural olive chairs and pale wall mouldings"],
    ["kitchen", 1535, 1024, "Green kitchen cabinetry, illuminated shelves and botanical prints"],
    ["blush-bedroom", 1535, 1024, "Blush bedroom with patterned wall panels and sheer curtains"],
    ["olive-bedroom", 1535, 1024, "Bedroom with a green headboard wall and woven bed frame"],
  ]),
];
