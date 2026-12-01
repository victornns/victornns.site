import { getTrackElement } from "@/features/portfolio/projects/components/screenAnimation/screenDom";
import type { ScreenTimeline } from "@/features/portfolio/projects/lib/screenAnimation/timeline";

const REWIND_DURATION = 700;
const REWIND_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

function readAnimatedProps(element: Element): Keyframe {
  const { opacity, transform } = getComputedStyle(element);
  return { opacity, transform };
}

/**
 * A screen's timeline playing on its elements: one Web Animation per track,
 * always played, paused and sought together so they stay in sync.
 */
export class ScreenPlayback {
  private readonly animations: Animation[];
  private rewinds: Animation[] = [];
  private readonly passDuration: number;
  private readonly firstMoveAt: number;

  constructor(screen: Element, timeline: ScreenTimeline) {
    this.passDuration = timeline.duration;
    this.firstMoveAt = timeline.firstMoveAt;
    this.animations = Object.entries(timeline.tracks).flatMap(
      ([id, keyframes]) => {
        const element = getTrackElement(screen, id);
        if (!element) return [];

        const animation = element.animate(keyframes, {
          duration: timeline.duration,
          iterations: timeline.iterations,
          fill: "both",
        });
        animation.pause();
        return [animation];
      },
    );
  }

  private get currentTime(): number {
    return Number(this.animations[0]?.currentTime ?? 0);
  }

  /** How far into its current pass it is, from 0 to 1. */
  get progress(): number {
    return (this.currentTime % this.passDuration) / this.passDuration;
  }

  get isAtStart(): boolean {
    return this.currentTime === 0;
  }

  private seek(time: number) {
    this.animations.forEach((animation) => {
      animation.currentTime = time;
    });
  }

  seekToProgress(progress: number) {
    this.seek(progress * this.passDuration);
  }

  setPlaying(isPlaying: boolean) {
    this.animations.forEach((animation) =>
      isPlaying ? animation.play() : animation.pause(),
    );
  }

  /** Skips the look at the top, so a hover answers right away. */
  startAtFirstMove() {
    this.cancelRewind();
    this.seek(this.firstMoveAt);
  }

  /** Eases every element from where it is back to how the pass starts, and stops there. */
  rewind() {
    const targets = this.animations.map(
      (animation) => (animation.effect as KeyframeEffect | null)?.target,
    );
    const current = targets.map(
      (target) => target && readAnimatedProps(target),
    );

    this.setPlaying(false);
    this.seek(0);

    this.rewinds = targets.flatMap((target, index) => {
      const from = current[index];
      if (!target || !from) return [];

      const to = readAnimatedProps(target);
      const isUnchanged =
        from.opacity === to.opacity && from.transform === to.transform;
      if (isUnchanged) return [];

      return [
        target.animate([from, to], {
          duration: REWIND_DURATION,
          easing: REWIND_EASING,
        }),
      ];
    });
  }

  private cancelRewind() {
    this.rewinds.forEach((rewind) => rewind.cancel());
    this.rewinds = [];
  }

  cancel() {
    this.cancelRewind();
    this.animations.forEach((animation) => animation.cancel());
  }
}
