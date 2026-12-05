"use client";

import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { HERO_CLIPS, HERO_WORDS } from "@/content/site";
import { useContrastColors } from "@/hooks/use-contrast-colors";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { MediaLayer } from "./media-layer";

type PlayPreference = "auto" | "playing" | "paused";
const HOLD_MS = 4500;
const CONTRAST_TARGETS = ["left", "center", "right", "pause"] as const;

export function HeroMontage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [cycle, setCycle] = useState<{ active: number; previous: number | null }>({ active: 0, previous: null });
  const [playPreference, setPlayPreference] = useState<PlayPreference>("auto");
  const reducedMotion = usePrefersReducedMotion();
  const isPlaying =
    playPreference === "auto" ? !reducedMotion : playPreference === "playing";

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      setCycle(({ active }) => ({ active: (active + 1) % HERO_CLIPS.length, previous: active }));
    }, HOLD_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, cycle]);

  const nextIndex = (cycle.active + 1) % HERO_CLIPS.length;
  const colors = useContrastColors(sectionRef, HERO_CLIPS[cycle.active], CONTRAST_TARGETS);

  const handlePlaybackBlocked = useCallback(
    () => setPlayPreference("paused"),
    [],
  );

  return (
    <section ref={sectionRef} className="relative h-svh w-full overflow-hidden bg-ink">
      {HERO_CLIPS.map((clip, index) => {
        const isActive = index === cycle.active;
        const isPrevious = index === cycle.previous;

        return (
          <MediaLayer
            key={clip.src}
            clip={clip}
            playing={isPlaying && (isActive || isPrevious)}
            preload={isActive || isPrevious || index === nextIndex ? "auto" : "none"}
            onPlaybackBlocked={handlePlaybackBlocked}
            className={clsx("transition-opacity duration-[1500ms] ease-in-out motion-reduce:transition-none", isActive ? "z-20 opacity-100" : isPrevious ? "z-10 opacity-100" : "z-0 opacity-0")}
          />
        );
      })}
      <h1
        lang="en"
        className="absolute inset-0 z-40 mx-auto grid max-w-[26rem] grid-cols-3 items-center px-6 font-display text-lg italic font-semibold leading-none [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]"
      >
        <span data-contrast-target="left" style={{ color: colors.left }} className="justify-self-start transition-colors duration-700 ease-out motion-reduce:transition-none">{HERO_WORDS[0]}</span>
        <span data-contrast-target="center" style={{ color: colors.center }} className="justify-self-center transition-colors duration-700 ease-out motion-reduce:transition-none">{HERO_WORDS[1]}</span>
        <span data-contrast-target="right" style={{ color: colors.right }} className="justify-self-end transition-colors duration-700 ease-out motion-reduce:transition-none">{HERO_WORDS[2]}</span>
      </h1>
      <button
        type="button"
        aria-label={isPlaying ? "Pausar" : "Reproducir"}
        onClick={() => setPlayPreference(isPlaying ? "paused" : "playing")}
        data-contrast-target="pause"
        className="absolute bottom-6 right-6 z-40 grid size-8 place-items-center opacity-60 transition-[color,opacity] duration-700 ease-out hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transition-none md:bottom-8 md:right-10"
        style={{ color: colors.pause }}
      >
        <svg
          width="10"
          height="10"
          viewBox="0 0 12 12"
          fill="currentColor"
          aria-hidden="true"
        >
          {isPlaying ? (
            <>
              <rect x="2" y="1" width="2.5" height="10" />
              <rect x="7.5" y="1" width="2.5" height="10" />
            </>
          ) : (
            <path d="M3 1l8 5-8 5z" />
          )}
        </svg>
      </button>
    </section>
  );
}
