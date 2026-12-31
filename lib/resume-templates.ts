export type ResumeTemplateId =
  // Original 5
  | "modern"
  | "classic"
  | "minimal"
  | "executive"
  | "creative"
  // Fresher templates
  | "bronzor"
  | "kakuna"
  | "clean"
  | "swiss"
  | "leafish"
  | "chikorita"
  // Experienced templates
  | "onyx"
  | "persian"
  | "latex_classic"
  | "awesome"
  // Style-based
  | "vivid"
  | "gengar"
  | "swiss_two";

export type ResumeTemplateCategory = "fresher" | "experienced" | "modern" | "classic_style" | "creative_style" | "ats_safe";

export type ResumeTemplateConfig = {
  id: ResumeTemplateId;
  name: string;
  description: string;
  bestFor: string;
  category: ResumeTemplateCategory[];
  style: string;
  layout: "single" | "two-column";
  atsScore: "high" | "medium" | "low";
  headerAlign: "left" | "center";
  pdfFont: "helvetica" | "times" | "courier";
  docxFont: "Arial" | "Georgia";
  accentColor: string;
  textRgb: [number, number, number];
  nameRgb: [number, number, number];
  sectionTitleRgb: [number, number, number];
  lineRgb: [number, number, number];
  textHex: string;
  nameHex: string;
  sectionTitleHex: string;
  lineHex: string;
  pageClass: string;
  headerClass: string;
  nameClass: string;
  contactClass: string;
  linksClass: string;
  sectionTitleClass: string;
  // Two-column sidebar config (optional)
  sidebarBgClass?: string;
  sidebarTextClass?: string;
  sidebarHeadingClass?: string;
};

export const RESUME_TEMPLATES: readonly ResumeTemplateConfig[] = [

  // ─── MODERN / GENERAL ───────────────────────────────────────────────

  {
    id: "modern",
    name: "Modern",
    description: "Centered header, clean sans-serif body, balanced whitespace. Works for any role.",
    bestFor: "Software engineers, analysts, product managers",
    category: ["modern", "ats_safe"],
    style: "Modern",
    layout: "single",
    atsScore: "high",
    accentColor: "#6366f1",
    headerAlign: "center",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [15, 23, 42],
    nameRgb: [15, 23, 42],
    sectionTitleRgb: [30, 41, 59],
    lineRgb: [203, 213, 225],
    textHex: "0F172A",
    nameHex: "0F172A",
    sectionTitleHex: "1E293B",
    lineHex: "CBD5E1",
    pageClass: "font-sans",
    headerClass: "border-b border-slate-300 pb-6 text-center",
    nameClass: "text-slate-950",
    contactClass: "justify-center text-slate-600",
    linksClass: "justify-center text-slate-700",
    sectionTitleClass: "border-b border-slate-300 text-slate-800",
  },

  {
    id: "minimal",
    name: "Minimal",
    description: "Ultra-clean with generous whitespace. Every line counts — nothing decorative.",
    bestFor: "Tech roles, startups, remote jobs",
    category: ["modern", "ats_safe", "fresher"],
    style: "Minimal",
    layout: "single",
    atsScore: "high",
    accentColor: "#64748b",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [51, 65, 85],
    nameRgb: [15, 23, 42],
    sectionTitleRgb: [71, 85, 105],
    lineRgb: [226, 232, 240],
    textHex: "334155",
    nameHex: "0F172A",
    sectionTitleHex: "475569",
    lineHex: "E2E8F0",
    pageClass: "font-sans",
    headerClass: "border-b border-slate-200 pb-5 text-left",
    nameClass: "text-slate-900 font-medium tracking-tight",
    contactClass: "justify-start text-slate-500",
    linksClass: "justify-start text-slate-500",
    sectionTitleClass: "border-b border-slate-200 text-slate-600 font-semibold",
  },

  // ─── FRESHER TEMPLATES ───────────────────────────────────────────────

  {
    id: "bronzor",
    name: "Bronzor",
    description: "Light gray ruled sections, left-aligned header, education placed prominently above experience.",
    bestFor: "Fresh graduates, internship seekers, entry-level applicants",
    category: ["fresher", "ats_safe"],
    style: "Clean",
    layout: "single",
    atsScore: "high",
    accentColor: "#94a3b8",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [30, 41, 59],
    nameRgb: [15, 23, 42],
    sectionTitleRgb: [71, 85, 105],
    lineRgb: [203, 213, 225],
    textHex: "1E293B",
    nameHex: "0F172A",
    sectionTitleHex: "475569",
    lineHex: "CBD5E1",
    pageClass: "font-sans",
    headerClass: "pb-5 text-left",
    nameClass: "text-3xl text-slate-900 font-bold tracking-tight",
    contactClass: "justify-start text-slate-500 mt-2",
    linksClass: "justify-start text-slate-500",
    sectionTitleClass: "border-b-2 border-slate-200 text-slate-500 uppercase text-sm tracking-widest",
  },

  {
    id: "kakuna",
    name: "Kakuna",
    description: "Sans-serif with an indigo name accent. Projects lead before experience — perfect for portfolio-heavy freshers.",
    bestFor: "CS freshers, project-heavy resumes, hackathon profiles",
    category: ["fresher", "ats_safe"],
    style: "Modern",
    layout: "single",
    atsScore: "high",
    accentColor: "#4f46e5",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [15, 23, 42],
    nameRgb: [67, 56, 202],
    sectionTitleRgb: [67, 56, 202],
    lineRgb: [199, 210, 254],
    textHex: "0F172A",
    nameHex: "4338CA",
    sectionTitleHex: "4338CA",
    lineHex: "C7D2FE",
    pageClass: "font-sans",
    headerClass: "border-b-2 border-indigo-200 pb-5 text-left",
    nameClass: "text-indigo-700 font-bold",
    contactClass: "justify-start text-slate-600",
    linksClass: "justify-start text-indigo-600",
    sectionTitleClass: "border-b border-indigo-200 text-indigo-600 font-bold",
  },

  {
    id: "clean",
    name: "Clean",
    description: "Light gray uppercase headings, generous line spacing, single-column. Inspired by Resume-Matcher's Clean template.",
    bestFor: "Any fresh graduate, general applications",
    category: ["fresher", "ats_safe", "modern"],
    style: "Clean",
    layout: "single",
    atsScore: "high",
    accentColor: "#6b7280",
    headerAlign: "center",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [55, 65, 81],
    nameRgb: [17, 24, 39],
    sectionTitleRgb: [107, 114, 128],
    lineRgb: [229, 231, 235],
    textHex: "374151",
    nameHex: "111827",
    sectionTitleHex: "6B7280",
    lineHex: "E5E7EB",
    pageClass: "font-sans",
    headerClass: "border-b border-gray-200 pb-5 text-center",
    nameClass: "text-gray-900 font-light tracking-widest uppercase text-3xl",
    contactClass: "justify-center text-gray-500 text-xs tracking-wide",
    linksClass: "justify-center text-gray-500 text-xs",
    sectionTitleClass: "border-b border-gray-200 text-gray-400 uppercase text-xs tracking-[0.2em] font-semibold",
  },

  {
    id: "swiss",
    name: "Swiss",
    description: "Centered serif name with thick ruled section headings. Inspired by Resume-Matcher's Swiss Single Column.",
    bestFor: "Finance, consulting, management freshers",
    category: ["fresher", "classic_style"],
    style: "Classic",
    layout: "single",
    atsScore: "high",
    accentColor: "#1e3a5f",
    headerAlign: "center",
    pdfFont: "times",
    docxFont: "Georgia",
    textRgb: [30, 41, 59],
    nameRgb: [15, 23, 42],
    sectionTitleRgb: [15, 23, 42],
    lineRgb: [30, 41, 59],
    textHex: "1E293B",
    nameHex: "0F172A",
    sectionTitleHex: "0F172A",
    lineHex: "1E293B",
    pageClass: "font-serif",
    headerClass: "border-b-2 border-slate-800 pb-5 text-center",
    nameClass: "text-slate-950 font-bold tracking-wide uppercase",
    contactClass: "justify-center text-slate-600 text-xs",
    linksClass: "justify-center text-slate-600 text-xs",
    sectionTitleClass: "border-b-2 border-slate-800 text-slate-900 uppercase text-sm tracking-widest font-bold",
  },

  {
    id: "leafish",
    name: "Leafish",
    description: "Two-column layout with a green sidebar for skills and contact. Main column for experience and projects.",
    bestFor: "CS freshers, ML/AI applicants, full-stack developers",
    category: ["fresher", "modern"],
    style: "Modern",
    layout: "two-column",
    atsScore: "medium",
    accentColor: "#16a34a",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [15, 23, 42],
    nameRgb: [255, 255, 255],
    sectionTitleRgb: [22, 163, 74],
    lineRgb: [187, 247, 208],
    textHex: "0F172A",
    nameHex: "FFFFFF",
    sectionTitleHex: "16A34A",
    lineHex: "BBF7D0",
    pageClass: "font-sans",
    headerClass: "bg-green-700 px-6 py-6 text-left",
    nameClass: "text-white font-bold",
    contactClass: "justify-start text-green-100 text-xs",
    linksClass: "justify-start text-green-200 text-xs",
    sectionTitleClass: "border-b border-green-200 text-green-700 font-bold uppercase text-sm tracking-wide",
    sidebarBgClass: "bg-green-50",
    sidebarTextClass: "text-slate-700",
    sidebarHeadingClass: "text-green-800 font-bold uppercase text-xs tracking-widest border-b border-green-200 pb-1 mb-2",
  },

  {
    id: "chikorita",
    name: "Chikorita",
    description: "Soft teal two-column layout. Left sidebar holds skills and education. Right column leads with summary and experience.",
    bestFor: "Design roles, UX, frontend developers, freshers",
    category: ["fresher", "creative_style"],
    style: "Creative",
    layout: "two-column",
    atsScore: "medium",
    accentColor: "#0d9488",
    headerAlign: "center",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [15, 23, 42],
    nameRgb: [255, 255, 255],
    sectionTitleRgb: [13, 148, 136],
    lineRgb: [153, 246, 228],
    textHex: "0F172A",
    nameHex: "FFFFFF",
    sectionTitleHex: "0D9488",
    lineHex: "99F6E4",
    pageClass: "font-sans",
    headerClass: "bg-teal-700 px-6 py-6 text-center",
    nameClass: "text-white font-bold",
    contactClass: "justify-center text-teal-100 text-xs",
    linksClass: "justify-center text-teal-200 text-xs",
    sectionTitleClass: "border-b border-teal-200 text-teal-700 font-bold uppercase text-sm tracking-wide",
    sidebarBgClass: "bg-teal-50",
    sidebarTextClass: "text-slate-700",
    sidebarHeadingClass: "text-teal-800 font-bold uppercase text-xs tracking-widest border-b border-teal-200 pb-1 mb-2",
  },

  // ─── EXPERIENCED TEMPLATES ────────────────────────────────────────────

  {
    id: "onyx",
    name: "Onyx",
    description: "Bold indigo name, achievement-focused layout. Work experience leads, education at the bottom. Inspired by Reactive Resume — Onyx.",
    bestFor: "Mid-level and senior engineers, tech leads, product managers",
    category: ["experienced", "modern", "ats_safe"],
    style: "Modern",
    layout: "single",
    atsScore: "high",
    accentColor: "#3730a3",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [15, 23, 42],
    nameRgb: [55, 48, 163],
    sectionTitleRgb: [55, 48, 163],
    lineRgb: [199, 210, 254],
    textHex: "0F172A",
    nameHex: "3730A3",
    sectionTitleHex: "3730A3",
    lineHex: "C7D2FE",
    pageClass: "font-sans",
    headerClass: "border-b-4 border-indigo-700 pb-5 text-left",
    nameClass: "text-indigo-800 font-bold tracking-tight",
    contactClass: "justify-start text-slate-600",
    linksClass: "justify-start text-indigo-700",
    sectionTitleClass: "border-b-2 border-indigo-200 text-indigo-700 font-bold uppercase tracking-wider",
  },

  {
    id: "persian",
    name: "Persian",
    description: "Compact serif layout, dense experience entries with bullet-ready descriptions. Inspired by Reactive Resume — Persian.",
    bestFor: "Senior engineers, 5+ years experience, consulting roles",
    category: ["experienced", "classic_style"],
    style: "Classic",
    layout: "single",
    atsScore: "high",
    accentColor: "#7c3aed",
    headerAlign: "left",
    pdfFont: "times",
    docxFont: "Georgia",
    textRgb: [30, 41, 59],
    nameRgb: [109, 40, 217],
    sectionTitleRgb: [109, 40, 217],
    lineRgb: [221, 214, 254],
    textHex: "1E293B",
    nameHex: "6D28D9",
    sectionTitleHex: "6D28D9",
    lineHex: "DDD6FE",
    pageClass: "font-serif",
    headerClass: "border-b-2 border-violet-300 pb-5 text-left",
    nameClass: "text-violet-800 font-bold",
    contactClass: "justify-start text-slate-600 text-sm",
    linksClass: "justify-start text-violet-700 text-sm",
    sectionTitleClass: "border-b border-violet-200 text-violet-700 font-bold uppercase tracking-wider text-sm",
  },

  {
    id: "latex_classic",
    name: "LaTeX Classic",
    description: "Serif body, small-caps name, company-first experience entries. Directly inspired by Resume-Matcher's LaTeX Classic template.",
    bestFor: "Academia, research, finance, law, formal corporate roles",
    category: ["experienced", "classic_style"],
    style: "Classic",
    layout: "single",
    atsScore: "high",
    accentColor: "#1e3a8a",
    headerAlign: "center",
    pdfFont: "times",
    docxFont: "Georgia",
    textRgb: [30, 41, 59],
    nameRgb: [30, 58, 138],
    sectionTitleRgb: [30, 58, 138],
    lineRgb: [30, 58, 138],
    textHex: "1E293B",
    nameHex: "1E3A8A",
    sectionTitleHex: "1E3A8A",
    lineHex: "1E3A8A",
    pageClass: "font-serif",
    headerClass: "border-b border-blue-900 pb-5 text-center",
    nameClass: "text-blue-900 font-bold tracking-[0.15em] uppercase",
    contactClass: "justify-center text-slate-600 text-sm",
    linksClass: "justify-center text-blue-800 text-sm",
    sectionTitleClass: "border-b border-blue-900 text-blue-900 uppercase text-sm tracking-[0.12em] font-bold",
  },

  {
    id: "awesome",
    name: "Awesome CV",
    description: "Teal accent bar under name, icon-style separator for contact info, clean ruled sections. Inspired by the Awesome-CV LaTeX template.",
    bestFor: "Senior developers, ML engineers, data scientists",
    category: ["experienced", "modern"],
    style: "Modern",
    layout: "single",
    atsScore: "high",
    accentColor: "#0f766e",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [30, 41, 59],
    nameRgb: [15, 118, 110],
    sectionTitleRgb: [15, 118, 110],
    lineRgb: [153, 246, 228],
    textHex: "1E293B",
    nameHex: "0F766E",
    sectionTitleHex: "0F766E",
    lineHex: "99F6E4",
    pageClass: "font-sans",
    headerClass: "border-b-4 border-teal-500 pb-5 text-left",
    nameClass: "text-teal-700 font-bold tracking-wide",
    contactClass: "justify-start text-slate-500 text-sm",
    linksClass: "justify-start text-teal-700 text-sm",
    sectionTitleClass: "border-b-2 border-teal-400 text-teal-700 uppercase tracking-widest text-sm font-bold",
  },

  // ─── CLASSIC STYLE ───────────────────────────────────────────────────

  {
    id: "classic",
    name: "Classic",
    description: "Traditional serif styling, blue name and section headings, formal left-aligned hierarchy.",
    bestFor: "Finance, banking, law, government, management",
    category: ["classic_style", "experienced"],
    style: "Classic",
    layout: "single",
    atsScore: "high",
    accentColor: "#1e3a8a",
    headerAlign: "left",
    pdfFont: "times",
    docxFont: "Georgia",
    textRgb: [30, 41, 59],
    nameRgb: [30, 58, 138],
    sectionTitleRgb: [30, 58, 138],
    lineRgb: [148, 163, 184],
    textHex: "1E293B",
    nameHex: "1E3A8A",
    sectionTitleHex: "1E3A8A",
    lineHex: "94A3B8",
    pageClass: "font-serif",
    headerClass: "border-b-2 border-slate-400 pb-5 text-left",
    nameClass: "text-blue-900",
    contactClass: "justify-start text-slate-700",
    linksClass: "justify-start text-slate-700",
    sectionTitleClass: "border-b-2 border-slate-400 text-blue-900",
  },

  {
    id: "executive",
    name: "Executive",
    description: "Thick bottom border under header, bold tracked name, wide-spaced section titles. Commands authority.",
    bestFor: "Directors, VPs, C-suite, 10+ years experience",
    category: ["experienced", "classic_style"],
    style: "Executive",
    layout: "single",
    atsScore: "high",
    accentColor: "#0f172a",
    headerAlign: "left",
    pdfFont: "times",
    docxFont: "Georgia",
    textRgb: [15, 23, 42],
    nameRgb: [15, 23, 42],
    sectionTitleRgb: [15, 23, 42],
    lineRgb: [51, 65, 85],
    textHex: "0F172A",
    nameHex: "0F172A",
    sectionTitleHex: "0F172A",
    lineHex: "334155",
    pageClass: "font-serif",
    headerClass: "border-b-4 border-slate-800 pb-5 text-left",
    nameClass: "text-slate-950 font-bold tracking-wide",
    contactClass: "justify-start text-slate-600",
    linksClass: "justify-start text-slate-600",
    sectionTitleClass: "border-b-2 border-slate-700 text-slate-950 tracking-widest",
  },

  // ─── CREATIVE / STYLE-BASED ──────────────────────────────────────────

  {
    id: "creative",
    name: "Creative",
    description: "Left teal border accent, teal section headings, clean sans-serif body. Stands out without overdoing it.",
    bestFor: "Design, marketing, content, UX/UI, creative agencies",
    category: ["creative_style", "experienced", "fresher"],
    style: "Creative",
    layout: "single",
    atsScore: "medium",
    accentColor: "#0f766e",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [30, 41, 59],
    nameRgb: [15, 118, 110],
    sectionTitleRgb: [15, 118, 110],
    lineRgb: [153, 246, 228],
    textHex: "1E293B",
    nameHex: "0F766E",
    sectionTitleHex: "0F766E",
    lineHex: "99F6E4",
    pageClass: "font-sans",
    headerClass: "border-b border-teal-200 border-l-4 border-l-teal-600 pb-5 pl-5 text-left",
    nameClass: "text-teal-700",
    contactClass: "justify-start text-slate-600",
    linksClass: "justify-start text-teal-800",
    sectionTitleClass: "border-b border-teal-200 text-teal-700",
  },

  {
    id: "gengar",
    name: "Gengar",
    description: "Dark purple sidebar with white text, light main column. Eye-catching two-column design for creative portfolios.",
    bestFor: "UI/UX designers, frontend developers, creative roles",
    category: ["creative_style", "fresher"],
    style: "Creative",
    layout: "two-column",
    atsScore: "low",
    accentColor: "#7c3aed",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [15, 23, 42],
    nameRgb: [255, 255, 255],
    sectionTitleRgb: [124, 58, 237],
    lineRgb: [221, 214, 254],
    textHex: "0F172A",
    nameHex: "FFFFFF",
    sectionTitleHex: "7C3AED",
    lineHex: "DDD6FE",
    pageClass: "font-sans",
    headerClass: "bg-violet-800 px-6 py-6 text-left",
    nameClass: "text-white font-bold",
    contactClass: "justify-start text-violet-200 text-xs",
    linksClass: "justify-start text-violet-300 text-xs",
    sectionTitleClass: "border-b border-violet-200 text-violet-700 font-bold uppercase text-sm tracking-wide",
    sidebarBgClass: "bg-violet-800",
    sidebarTextClass: "text-violet-100",
    sidebarHeadingClass: "text-violet-300 font-bold uppercase text-xs tracking-widest border-b border-violet-600 pb-1 mb-2",
  },

  {
    id: "vivid",
    name: "Vivid",
    description: "Two-tone name, colored small-caps section headings, arrow bullets. Inspired by Resume-Matcher's Vivid template.",
    bestFor: "Marketing, sales, business development, startup roles",
    category: ["creative_style", "experienced"],
    style: "Modern",
    layout: "two-column",
    atsScore: "medium",
    accentColor: "#dc2626",
    headerAlign: "left",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [15, 23, 42],
    nameRgb: [220, 38, 38],
    sectionTitleRgb: [220, 38, 38],
    lineRgb: [254, 202, 202],
    textHex: "0F172A",
    nameHex: "DC2626",
    sectionTitleHex: "DC2626",
    lineHex: "FECACA",
    pageClass: "font-sans",
    headerClass: "border-b-2 border-red-200 pb-5 text-left",
    nameClass: "text-red-600 font-bold",
    contactClass: "justify-start text-slate-600",
    linksClass: "justify-start text-red-600",
    sectionTitleClass: "border-b border-red-200 text-red-600 font-bold uppercase text-sm tracking-wide",
    sidebarBgClass: "bg-red-50",
    sidebarTextClass: "text-slate-700",
    sidebarHeadingClass: "text-red-700 font-bold uppercase text-xs tracking-widest border-b border-red-200 pb-1 mb-2",
  },

  {
    id: "swiss_two",
    name: "Swiss Two-Col",
    description: "65/35 two-column layout, centered header, subtle vertical divider. Inspired by Resume-Matcher's Swiss Two Column.",
    bestFor: "Software engineers, data scientists, tech leads",
    category: ["modern", "experienced"],
    style: "Modern",
    layout: "two-column",
    atsScore: "medium",
    accentColor: "#0f172a",
    headerAlign: "center",
    pdfFont: "helvetica",
    docxFont: "Arial",
    textRgb: [30, 41, 59],
    nameRgb: [15, 23, 42],
    sectionTitleRgb: [15, 23, 42],
    lineRgb: [100, 116, 139],
    textHex: "1E293B",
    nameHex: "0F172A",
    sectionTitleHex: "0F172A",
    lineHex: "64748B",
    pageClass: "font-sans",
    headerClass: "border-b-2 border-slate-700 pb-5 text-center",
    nameClass: "text-slate-900 font-bold tracking-wide uppercase",
    contactClass: "justify-center text-slate-500 text-xs",
    linksClass: "justify-center text-slate-500 text-xs",
    sectionTitleClass: "border-b border-slate-600 text-slate-700 uppercase text-xs tracking-[0.15em] font-bold",
    sidebarBgClass: "bg-slate-50",
    sidebarTextClass: "text-slate-700",
    sidebarHeadingClass: "text-slate-700 font-bold uppercase text-xs tracking-widest border-b border-slate-300 pb-1 mb-2",
  },

] as const;

// ─── CATEGORY DEFINITIONS ────────────────────────────────────────────────────

export const TEMPLATE_CATEGORIES = [
  { id: "all",            label: "All Templates",    count: 0 },
  { id: "fresher",        label: "🎓 Fresher",        count: 0 },
  { id: "experienced",    label: "💼 Experienced",    count: 0 },
  { id: "modern",         label: "⚡ Modern",         count: 0 },
  { id: "classic_style",  label: "📜 Classic",        count: 0 },
  { id: "creative_style", label: "🎨 Creative",       count: 0 },
  { id: "ats_safe",       label: "🤖 ATS-Safe",       count: 0 },
] as const;

// ─── LOOKUP MAP ──────────────────────────────────────────────────────────────

const TEMPLATE_CONFIG_BY_ID = RESUME_TEMPLATES.reduce(
  (acc, t) => { acc[t.id] = t; return acc; },
  {} as Record<ResumeTemplateId, ResumeTemplateConfig>
);

export function normalizeResumeTemplateId(value: unknown): ResumeTemplateId {
  if (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(TEMPLATE_CONFIG_BY_ID, value)
  ) {
    return value as ResumeTemplateId;
  }
  return "modern";
}

export function getResumeTemplateConfig(value: unknown): ResumeTemplateConfig {
  return TEMPLATE_CONFIG_BY_ID[normalizeResumeTemplateId(value)];
}
