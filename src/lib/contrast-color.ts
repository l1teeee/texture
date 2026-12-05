export type Rgb = { r: number; g: number; b: number };

const TARGET_CONTRAST = 3.2;
const CHROMA = 0.14;
const DARK_TEXT_LUMINANCE = 0.33;
const LIGHTNESS_STEPS = 200;

export function hexToRgb(hex: string): Rgb {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Invalid hex color: ${hex}`);
  return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) };
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
}

function relativeLuminance(color: Rgb): number {
  return 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
}

function contrastRatio(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function toOklch({ r, g, b }: Rgb) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return { L, C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
}

function fromOklch(L: number, C: number, h: number): Rgb {
  const A = C * Math.cos(h * Math.PI / 180);
  const B = C * Math.sin(h * Math.PI / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3;
  return {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  };
}

function findLightness(start: number, direction: number, hue: number, backgroundLuminance: number): Rgb | null {
  for (let step = start; step >= 0 && step <= LIGHTNESS_STEPS; step += direction) {
    for (let i = 0; i <= 28; i++) {
      const linear = fromOklch(step / LIGHTNESS_STEPS, Math.max(0, CHROMA - i * 0.005), hue);
      const color = { r: linearToSrgb(linear.r), g: linearToSrgb(linear.g), b: linearToSrgb(linear.b) };
      if ([color.r, color.g, color.b].every(c => c >= -1e-6 && c <= 1 + 1e-6)) {
        if (contrastRatio(relativeLuminance(linear), backgroundLuminance) >= TARGET_CONTRAST) return color;
        break;
      }
    }
  }
  return null;
}

export function contrastingColor(background: Rgb): string {
  const linear = { r: srgbToLinear(background.r / 255), g: srgbToLinear(background.g / 255), b: srgbToLinear(background.b / 255) };
  const luminance = relativeLuminance(linear);
  const oklch = toOklch(linear);
  const hue = (oklch.h + 180) % 360;
  const start = Math.round(oklch.L * LIGHTNESS_STEPS);
  const direction = luminance > DARK_TEXT_LUMINANCE ? -1 : 1;
  const color = findLightness(start, direction, hue, luminance) ?? findLightness(start, -direction, hue, luminance);
  if (!color) return contrastRatio(0, luminance) >= contrastRatio(1, luminance) ? "#000000" : "#ffffff";
  return `#${[color.r, color.g, color.b].map(c => Math.round(Math.max(0, Math.min(1, c)) * 255).toString(16).padStart(2, "0")).join("")}`;
}
