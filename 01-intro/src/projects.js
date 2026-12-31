/**
 * Showcase data registry — structured so new client projects, capabilities,
 * hotspots, and customizer presets can be added cleanly in one place.
 */

// Verified external destination from the repository metadata (no invented emails/phones).
export const VERIFIED_REPO_URL =
  "https://github.com/vijayavenkatesh975/Creative-Experiences";

export const PROJECTS = [
  {
    id: "perfume",
    index: "01",
    title: "PERFUME",
    subtitle: "Eau de Parfum — Luxury Scroll Experience",
    category: "Luxury Product Campaign",
    summary:
      "A sensory, scroll-choreographed fragrance showcase pairing Blender Cycles crystal renders, optical-flow transitions, custom GLSL refraction shaders, and interactive bottle inspection.",
    tags: ["Blender Cycles", "Three.js", "Optical Flow", "GLSL"],
    liveUrl: "https://perfume-eau-de-parfum.onrender.com/",
    liveLabel: "Live Demo",
    desktopImage: "/studio/projects/perfume-desktop.webp",
    mobileImage: "/studio/projects/perfume-mobile.webp",
    metrics: [
      { label: "Render Engine", value: "Cycles OptiX" },
      { label: "View Sweep", value: "76° / 25 frames" },
      { label: "Devices", value: "Desktop & Mobile" },
    ],
  },
  {
    id: "forma-35",
    index: "02",
    title: "FORMA 35",
    subtitle: "Original Rangefinder Concept — Interactive 3D",
    category: "Interactive Product Launch",
    summary:
      "A machined rangefinder concept sculpted in Blender with pebbled leatherette, anodized chassis, brushed titanium plates, live material switching, and an exploded optical barrel.",
    tags: ["Meshopt GLB", "PBR Materials", "Live Configurator", "WebGL2"],
    liveUrl: null,
    actionLabel: "Customize in 3D",
    actionTarget: "customizer",
    desktopImage: "/studio/display.webp",
    mobileImage: "/studio/phone.webp",
    metrics: [
      { label: "Materials", value: "4 Live Finishes" },
      { label: "Pipeline", value: "Single WebGL2" },
      { label: "Asset", value: "Optimized GLB" },
    ],
  },
];

export const CAPABILITIES = [
  {
    id: "product-ads",
    tag: "01",
    title: "Cinematic product advertisements",
    summary:
      "Studio-lit Cycles hero frames and macro camera reveals engineered for launches and paid social.",
    preview: "/studio/f2.webp",
    subject: "camera",
    scene: 2.69,
  },
  {
    id: "interactive-3d",
    tag: "02",
    title: "Interactive 3D websites",
    summary:
      "Real-time WebGL2 products visitors can drag, rotate, zoom, and inspect right inside the browser.",
    preview: "/studio/f1.webp",
    subject: "lens",
    scene: 1.23,
  },
  {
    id: "luxury-presentations",
    tag: "03",
    title: "Luxury product presentations",
    summary:
      "Editorial typography, tactile PBR materials, and dramatic rim lighting built for flagship launches.",
    preview: "/studio/projects/perfume-desktop.webp",
    subject: "mercury",
    scene: 4.81,
  },
  {
    id: "scroll-storytelling",
    tag: "04",
    title: "Scroll-driven storytelling",
    summary:
      "Every scroll pixel choreographs cameras, exploded assemblies, shaders, and responsive device layouts.",
    preview: "/studio/f3.webp",
    subject: "devices",
    scene: 3.36,
  },
  {
    id: "configurators",
    tag: "05",
    title: "Interactive product configurators",
    summary:
      "Instant chrome, gold, glass, and matte switches with responsive reflections and lighting presets.",
    preview: "/studio/camera.webp",
    subject: "camera",
    target: "customizer",
  },
  {
    id: "brand-experiences",
    tag: "06",
    title: "Creative brand experiences",
    summary:
      "Reactive particle emblems, liquid-chrome morphs, and bespoke web audio tailored to your identity.",
    preview: "/studio/f0.webp",
    subject: "mark",
    scene: 0,
  },
];

export const HOTSPOTS = [
  {
    id: "monogram-particles",
    scene: 0,
    anchor: "mark",
    label: "Surface-Sampled Particle Reveal",
    category: "Brand Identity",
    effect:
      "6,500 GPU particles sample the extruded CE mesh triangles directly in 3D space and respond to cursor velocity with depth parallax.",
    marketing:
      "Turn static logos into memorable launch openings that hold visitor attention from the very first frame.",
  },
  {
    id: "optic-coating",
    scene: 1,
    anchor: "lens",
    label: "Multi-Layer GLSL Optics",
    category: "Custom Shader",
    effect:
      "A fragment shader simulates thin-film anti-reflective coatings, 10 brushed aperture blades, and softbox specular reflections.",
    marketing:
      "Showcase precision engineering — optics, watches, glass, or audio hardware — with macro detail that scales infinitely.",
  },
  {
    id: "forma-chassis",
    scene: 2,
    anchor: "camera",
    label: "PBR Rangefinder Chassis",
    category: "Material & Lighting",
    effect:
      "Blender-modeled housing with pebbled leatherette normal/roughness tiles, brushed titanium plates, and a hotshoe + rear LCD.",
    marketing:
      "Let buyers inspect finishes up close, swap materials live, and build confidence before clicking buy.",
  },
  {
    id: "forma-barrel",
    scene: 2,
    anchor: "barrel",
    label: "Exploded Optical Assembly",
    category: "Choreographed Mechanics",
    effect:
      "Scroll separates five machined barrel groups, coated lens elements, chassis, and dials along the optical axis with zero extra models.",
    marketing:
      "Explain internal engineering, layering, and craftsmanship without walls of specification text.",
  },
  {
    id: "responsive-campaign",
    scene: 3,
    anchor: "devices",
    label: "Synchronized Multi-Screen Art",
    category: "Omnichannel Launch",
    effect:
      "The Cycles product render feeds directly onto both desktop display and mobile device screens inside the same 3D stage.",
    marketing:
      "Prove campaign consistency across flagship hero sites, mobile commerce, and launch decks in one glance.",
  },
  {
    id: "mercury-morph",
    scene: 4,
    anchor: "mercury",
    label: "Pinch-Free Morph Target",
    category: "Sculptural Motion",
    effect:
      "A closed parallel-transport (Bishop-frame) tube deforms continuously from trefoil knot to liquid heart using a Blender shape key.",
    marketing:
      "Give intangible brand values — fluidity, luxury, transformation — a physical, tactile silhouette.",
  },
  {
    id: "finale-mark",
    scene: 5,
    anchor: "mark",
    label: "Seamless Return Loop",
    category: "Conversion Transition",
    effect:
      "The heart dissolves back into the studio mark while seamlessly transitioning into the interactive showcase and brief builder below.",
    marketing:
      "Guide viewers from emotional hook straight into proof of work and clear next actions without abrupt page reloads.",
  },
];

export const STYLES = {
  luxury: {
    label: "Luxury",
    accent: "#ff531c",
    bgTint: "radial-gradient(ellipse at 68% 50%, rgba(164, 52, 16, 0.34), transparent 56%), #070707",
    envIntensity: 0.62,
    particleMul: 1.0,
    note: "Warm titanium, vermilion rim, measured inertia",
  },
  futuristic: {
    label: "Futuristic",
    accent: "#38bdf8",
    bgTint: "radial-gradient(ellipse at 68% 50%, rgba(14, 116, 198, 0.32), transparent 58%), #05070c",
    envIntensity: 0.78,
    particleMul: 1.35,
    note: "Precision cyan optic flare, elevated specular contrast",
  },
  minimal: {
    label: "Minimal",
    accent: "#e5e3dc",
    bgTint: "radial-gradient(ellipse at 68% 50%, rgba(190, 188, 180, 0.14), transparent 60%), #090909",
    envIntensity: 0.56,
    particleMul: 0.55,
    note: "Gallery monochrome, soft fill, calm stillness",
  },
};

export const MATERIALS = {
  original: { label: "Signature", swatch: "linear-gradient(135deg,#a2a5ad 48%,#ff531c 52%)" },
  chrome: { label: "Chrome", swatch: "linear-gradient(135deg,#f8fafc,#64748b,#e2e8f0)" },
  gold: { label: "Gold", swatch: "linear-gradient(135deg,#fde68a,#b45309,#f59e0b)" },
  glass: { label: "Glass", swatch: "linear-gradient(135deg,rgba(186,230,253,.9),rgba(30,58,138,.45),rgba(255,255,255,.7))" },
  matte: { label: "Matte", swatch: "linear-gradient(135deg,#27272a,#09090b)" },
};

export const LIGHTINGS = {
  studio: { label: "Studio", note: "Balanced key & softbox fill" },
  cinematic: { label: "Cinematic", note: "Deep shadow & warm edge rim" },
  neon: { label: "Neon", note: "Electric cyan / magenta rim split" },
};
