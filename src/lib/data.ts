/**
 * Conteúdo do site do Studio Thais Oliveira.
 * Textos, fotos, cores e links ficam todos aqui.
 */

const P = "/images/looks";
const S = "/images/studio";
const C = "/images/cursos";

export const SITE = {
  whatsapp: "https://wa.me/message/F7RXNPID7C6SE1",
  instagram: "https://www.instagram.com/studiothaisoliveiraa_/",
  handle: "@studiothaisoliveiraa_",
  address: "Av. Aristóteles Fernandes Valadares, Arinos – MG, 38680‑000",
  maps: "https://www.google.com/maps/search/?api=1&query=Avenida%20Arist%C3%B3teles%20Fernandes%20Valadares%2C%20Arinos%20MG%2038680-000",
} as const;

export type HeroTheme = {
  /** Centro do brilho radial. */
  glow: string;
  /** Meio do gradiente. */
  mid: string;
  /** Borda do gradiente. */
  edge: string;
  /** Botão e detalhes que acompanham o look. */
  accent: string;
  /** Texto sobre o botão. */
  onAccent: string;
};

export type HeroSlide = {
  key: string;
  model: string;
  /** Título quebrado em linhas. */
  title: [string, string];
  /** Palavra gigante atrás do espelho. */
  word: string;
  description: string;
  /** Destaque ao lado do botão. */
  highlight: string;
  img: string;
  life: string;
  specs: [{ value: string; label: string }, { value: string; label: string }];
  theme: HeroTheme;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    key: "volume-brasileiro",
    model: "Volume brasileiro",
    title: ["Volume", "em Y"],
    word: "VOLUME",
    description:
      "Fios em formato Y que preenchem e dão textura, com leveza para o dia a dia. Cada mapping é desenhado para o seu olhar.",
    highlight: "Arinos · MG",
    img: `${P}/volume-brasileiro.webp`,
    life: `${S}/espaco.webp`,
    specs: [
      { value: "Y", label: "formato do fio" },
      { value: "Master", label: "certificação internacional" },
    ],
    theme: { glow: "#b8945c", mid: "#3d2b1a", edge: "#0d0906", accent: "#ecd3a0", onAccent: "#1b130a" },
  },
  {
    key: "fio-a-fio",
    model: "Fio a fio",
    title: ["Fio", "a fio"],
    word: "LEVE",
    description:
      "Um fio aplicado sobre cada cílio natural. Para quem quer acordar pronta sem perder a naturalidade.",
    highlight: "Efeito natural",
    img: `${P}/fio-a-fio.webp`,
    life: `${S}/aula.webp`,
    specs: [
      { value: "1:1", label: "um fio por cílio" },
      { value: "Master", label: "certificação internacional" },
    ],
    theme: { glow: "#c9857c", mid: "#47201f", edge: "#120606", accent: "#f2c4b8", onAccent: "#2a100d" },
  },
  {
    key: "efeito-fox",
    model: "Efeito Fox",
    title: ["Efeito", "Fox"],
    word: "FOX",
    description:
      "O canto externo alongado que levanta o olhar. Será que o Efeito Fox combina com você? A gente descobre no seu mapping.",
    highlight: "Olhar alongado",
    img: `${P}/efeito-fox.webp`,
    life: `${S}/thais.webp`,
    specs: [
      { value: "Fox", label: "canto externo longo" },
      { value: "Master", label: "certificação internacional" },
    ],
    theme: { glow: "#9c90a8", mid: "#2d2636", edge: "#0b090e", accent: "#ddd0e6", onAccent: "#1c1524" },
  },
  {
    key: "glamour",
    model: "Glamour",
    title: ["Efeito", "Glam"],
    word: "GLAM",
    description:
      "Camadas e curvatura para quem quer chegar e ser notada. A arte de realçar o que é único.",
    highlight: "Curvatura",
    img: `${P}/glamour.webp`,
    life: `${S}/cafe.webp`,
    specs: [
      { value: "Glam", label: "camadas e curvatura" },
      { value: "Master", label: "certificação internacional" },
    ],
    theme: { glow: "#d9774f", mid: "#4c1f10", edge: "#130603", accent: "#ffb08c", onAccent: "#2b0f05" },
  },
  {
    key: "volumao",
    model: "Volumão",
    title: ["Super", "Volume"],
    word: "IMPACTO",
    description:
      "Densidade máxima para quem ama um olhar marcante. Leques cheios, olhar aberto, presença de longe.",
    highlight: "Alto impacto",
    img: `${P}/volumao.webp`,
    life: `${S}/certificado.webp`,
    specs: [
      { value: "Máx.", label: "densidade" },
      { value: "Master", label: "certificação internacional" },
    ],
    theme: { glow: "#b8323f", mid: "#430d15", edge: "#110205", accent: "#e8495a", onAccent: "#ffffff" },
  },
];

export type Look = {
  name: string;
  img: string;
  bg: string;
  /** Tinta do texto sobre o fundo. */
  ink: string;
  /** Fundo escuro: o menu troca para tinta clara. */
  dark?: boolean;
};

/** Do mais leve ao mais intenso, com o fundo escurecendo junto. */
export const LOOKS: Look[] = [
  { name: "Natural", img: `${P}/alinhamento.webp`, bg: "#efe6da", ink: "#1a120b" },
  { name: "Fio a fio", img: `${P}/fio-a-fio.webp`, bg: "#e2c9b4", ink: "#1f120a" },
  { name: "Brasileiro", img: `${P}/volume-brasileiro.webp`, bg: "#d9a79a", ink: "#2a100c" },
  { name: "Glamour", img: `${P}/glamour.webp`, bg: "#b9603f", ink: "#fff5ee", dark: true },
  { name: "Glam Cat", img: `${P}/cat.webp`, bg: "#7d1f2d", ink: "#fff0f0", dark: true },
  { name: "Fox", img: `${P}/efeito-fox.webp`, bg: "#4a2f22", ink: "#fbf1e6", dark: true },
  { name: "Volumão", img: `${P}/volumao.webp`, bg: "#14100d", ink: "#f6efe6", dark: true },
];

export const CRAFT = {
  macro: "/images/detail/macro.webp",
  front: `${P}/volume-brasileiro.webp`,
  notes: [
    { id: "mapping", value: "Mapping", label: "Desenho feito para o formato do seu olho", x: 50, y: 2, side: "top" },
    { id: "curvatura", value: "Curvatura", label: "Escolhida para abrir o seu olhar", x: 76, y: 35, side: "right" },
    { id: "isolamento", value: "Fio a fio", label: "Cada cílio natural trabalhado sozinho", x: 22, y: 40, side: "left" },
    { id: "alinhamento", value: "Alinhamento", label: "Conforto e durabilidade", x: 50, y: 98, side: "bottom" },
  ],
} as const;

export type StudioShot = { src: string; caption: string; speed: number };

export const STUDIO_SHOTS: StudioShot[] = [
  { src: `${S}/espaco.webp`, caption: "Conforto e luxo em Arinos", speed: -0.18 },
  { src: `${S}/thais.webp`, caption: "Thais Oliveira, lash designer e educadora", speed: 0.12 },
  { src: `${S}/cafe.webp`, caption: "Um mimo para cada cliente", speed: -0.08 },
  { src: `${S}/aula.webp`, caption: "Curso de extensão de cílios", speed: 0.22 },
  { src: `${S}/certificado.webp`, caption: "Mais uma aluna certificada", speed: -0.14 },
];

export type CourseItem = { name: string; kind: string; cta: string; img: string };

export const COURSES: CourseItem[] = [
  { name: "Extensão de cílios", kind: "Curso", cta: "Quero minha vaga", img: `${C}/extensao.webp` },
  { name: "Aperfeiçoa Lash", kind: "Mentoria", cta: "Quero a mentoria", img: `${C}/mentoria.webp` },
  { name: "Apostila", kind: "Material do curso", cta: "Saber mais", img: `${C}/kit.webp` },
  { name: "Kit Studio", kind: "Caixa da aluna", cta: "Saber mais", img: `${C}/caixa.webp` },
  { name: "Certificado", kind: "Entregue pela Thais", cta: "Saber mais", img: `${C}/certificado.webp` },
];

export const NAV = [
  { label: "Início", href: "#top" },
  { label: "Técnica", href: "#tecnica" },
  { label: "Efeitos", href: "#efeitos" },
  { label: "Studio", href: "#studio" },
  { label: "Cursos", href: "#cursos" },
];
