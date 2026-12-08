"use client";

import { useEffect, useRef } from "react";

import { useScreenMotion } from "@/features/portfolio/projects/components/screenAnimation/ScreenMotionControl";
import { usePrefersReducedMotion } from "@/features/portfolio/projects/components/screenAnimation/useMediaQuery";

/**
 * A decorative screen recording, looping silently over its still. It's only
 * downloaded once in view, stops out of view or when the visitor pauses, and
 * never plays with reduced motion.
 */
export function ScreenVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { isPaused, registerPlayback } = useScreenMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    return registerPlayback();
  }, [prefersReducedMotion, registerPlayback]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || isPaused) return;

    const observer = new IntersectionObserver(([entry]) => {
      // A refused autoplay leaves the still in place.
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [prefersReducedMotion, isPaused]);

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      className="absolute inset-0 size-full object-cover object-top"
    />
  );
}
