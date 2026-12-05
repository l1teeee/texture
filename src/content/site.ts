export type HeroClip = { src: string; tone: string };

export const HERO_CLIPS: HeroClip[] = [
  { src: "/media/hero/01-lienzo.mp4", tone: "#d6d2bd" },
  { src: "/media/hero/02-grietas.mp4", tone: "#9da2a6" },
  { src: "/media/hero/03-escarcha.mp4", tone: "#a9b4c2" },
  { src: "/media/hero/04-hielo.mp4", tone: "#d8dadc" },
  { src: "/media/hero/05-nieve-rio.mp4", tone: "#c9ccd0" },
  { src: "/media/hero/06-hielo-oscuro.mp4", tone: "#3f4c5c" },
  { src: "/media/hero/07-marmol.mp4", tone: "#3b3d40" },
  { src: "/media/hero/08-agua.mp4", tone: "#7d8276" },
  { src: "/media/hero/09-cultivo.mp4", tone: "#3f6b3a" },
  { src: "/media/hero/10-reticula-verde.mp4", tone: "#2f5d36" },
];

export const HERO_WORDS = ["Everything", "has", "texture"] as const;
