"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import type { HeroClip } from "@/content/site";

type MediaLayerProps = {
  clip: HeroClip;
  playing: boolean;
  preload: "auto" | "none";
  className?: string;
  onPlaybackBlocked: () => void;
};

export function MediaLayer({
  clip,
  playing,
  preload,
  className,
  onPlaybackBlocked,
}: MediaLayerProps) {
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!playing) {
      video.pause();
      return;
    }
    video.muted = true;
    video.currentTime = 0;
    // Autoplay can be refused by the browser; the frame stays visible and the parent decides what to show.
    video.play().catch(onPlaybackBlocked);
  }, [playing, onPlaybackBlocked]);

  return (
    <div
      className={clsx("absolute inset-0 overflow-hidden", className)}
      style={{ backgroundColor: clip.tone }}
    >
      {failed ? null : (
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          src={clip.src}
          muted
          loop
          playsInline
          preload={preload}
          aria-hidden="true"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
