import { useEffect, useRef, useState, type RefObject } from "react";
import type { HeroClip } from "@/content/site";
import { contrastingColor, hexToRgb, type Rgb } from "@/lib/contrast-color";

function averageColorBehind(video: HTMLVideoElement, containerRect: DOMRect, targetRect: DOMRect, ctx: CanvasRenderingContext2D): Rgb {
  const scale = Math.max(containerRect.width / video.videoWidth, containerRect.height / video.videoHeight);
  const offsetX = (containerRect.width - video.videoWidth * scale) / 2;
  const offsetY = (containerRect.height - video.videoHeight * scale) / 2;
  const x = (targetRect.left - 12 - containerRect.left - offsetX) / scale;
  const y = (targetRect.top - 12 - containerRect.top - offsetY) / scale;
  const width = (targetRect.width + 24) / scale;
  const height = (targetRect.height + 24) / scale;
  const sx = Math.max(0, Math.min(video.videoWidth - 1, x));
  const sy = Math.max(0, Math.min(video.videoHeight - 1, y));
  const sw = Math.max(1, Math.min(video.videoWidth, x + width) - sx);
  const sh = Math.max(1, Math.min(video.videoHeight, y + height) - sy);
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, 16, 4);
  const data = ctx.getImageData(0, 0, 16, 4).data;
  let r = 0;
  let g = 0;
  let b = 0;
  for (let i = 0; i < data.length; i += 4) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
  }
  return { r: r / 64, g: g / 64, b: b / 64 };
}

export function useContrastColors<K extends string>(containerRef: RefObject<HTMLElement | null>, clip: HeroClip, keys: readonly K[]): Record<K, string> {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [colors, setColors] = useState<Record<K, string>>(() => {
    const fallback = contrastingColor(hexToRgb(clip.tone));
    return Object.fromEntries(keys.map(key => [key, fallback])) as Record<K, string>;
  });

  useEffect(() => {
    const fallback = contrastingColor(hexToRgb(clip.tone));
    function tick() {
      const container = containerRef.current;
      if (!container) return;
      if (!canvasRef.current) {
        canvasRef.current = document.createElement("canvas");
        canvasRef.current.width = 16;
        canvasRef.current.height = 4;
      }
      const ctx = canvasRef.current.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("2D canvas context unavailable");
      const video = container.querySelector<HTMLVideoElement>(`video[src="${clip.src}"]`);
      const ready = video !== null && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0;
      const next = {} as Record<K, string>;
      for (const key of keys) {
        const el = container.querySelector<HTMLElement>(`[data-contrast-target="${key}"]`);
        next[key] = ready && el ? contrastingColor(averageColorBehind(video, container.getBoundingClientRect(), el.getBoundingClientRect(), ctx)) : fallback;
      }
      setColors(prev => keys.every(key => prev[key] === next[key]) ? prev : next);
    }
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 400);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [containerRef, clip, keys]);

  return colors;
}
