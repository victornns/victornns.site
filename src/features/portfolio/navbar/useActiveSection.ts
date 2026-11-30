"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { getActiveSectionId } from "@/features/portfolio/navbar/lib/sectionScroll";
import type { Locale } from "@/i18n/config";
import type { SectionId } from "@/i18n/sections";

const SCROLL_IDLE_MS = 150;

/** Highlights whichever section is currently in view, following the scroll position. */
export function useActiveSection(locale: Locale) {
  const pathname = usePathname();
  const [activeSectionId, setActiveSectionId] = useState<SectionId | null>(
    null,
  );

  // Set while a click's own scroll-to animation is still moving: clicking a
  // link marks it active right away (see markActive below), but the
  // resulting smooth scroll passes through other sections' zones on the way
  // to its target, and live scroll-spy updates would otherwise flip the
  // active link back and forth before settling on the right one.
  const isFollowingClickRef = useRef(false);
  const settleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncActiveSection = useCallback(() => {
    setActiveSectionId(getActiveSectionId(locale));
  }, [locale]);

  // Once scrolling settles, resume following the real scroll position — this
  // is what lifts the click hold above. Also armed by the click itself, so
  // the hold is lifted even when the click doesn't scroll at all.
  const scheduleSettle = useCallback(() => {
    if (settleTimeoutRef.current !== null) {
      clearTimeout(settleTimeoutRef.current);
    }
    settleTimeoutRef.current = setTimeout(() => {
      settleTimeoutRef.current = null;
      isFollowingClickRef.current = false;
      syncActiveSection();
    }, SCROLL_IDLE_MS);
  }, [syncActiveSection]);

  useEffect(() => {
    let frame: number | null = null;

    function syncOnNextFrame() {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        syncActiveSection();
      });
    }

    function handleScroll() {
      scheduleSettle();
      if (!isFollowingClickRef.current) {
        syncOnNextFrame();
      }
    }

    // A click on another page's section link lands here mid-hold: syncing
    // right away would replace the clicked section with whatever is in view
    // before the scroll to it has started.
    if (isFollowingClickRef.current) {
      scheduleSettle();
    } else {
      syncActiveSection();
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
      if (settleTimeoutRef.current !== null) {
        clearTimeout(settleTimeoutRef.current);
        settleTimeoutRef.current = null;
      }
    };
  }, [pathname, syncActiveSection, scheduleSettle]);

  /** Marks a section active right away (e.g. when its navbar link is clicked), holding that state until the resulting scroll settles. */
  function markActive(sectionId: SectionId) {
    isFollowingClickRef.current = true;
    setActiveSectionId(sectionId);
    scheduleSettle();
  }

  return { activeSectionId, markActive };
}
