import { screenTrackProps } from "@/features/portfolio/projects/components/screenAnimation/useScreenAnimation";
import { SCREEN_TRACKS } from "@/features/portfolio/projects/lib/screenAnimation/timeline";
import { tw } from "@/lib/tailwind";

// Sized in `cqw` of the device they sit in, with a floor so they stay
// readable on the smallest mockups. Hidden until the timeline shows them.
const CURSOR_CLASSNAME = tw`block w-[max(9px,2.2cqw)] origin-top-left opacity-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]`;

const CLICK_RIPPLE_CLASSNAME = tw`absolute left-0 top-0 -ml-[max(7px,1.6cqw)] -mt-[max(7px,1.6cqw)] size-[max(14px,3.2cqw)] rounded-full bg-black/25 opacity-0`;

// Centred on the touch point by negative margins, since the timeline owns
// their transforms.
const FINGER_CLASSNAME = tw`absolute left-0 top-0 -ml-[clamp(7px,4.5cqw,20px)] -mt-[clamp(7px,4.5cqw,20px)] size-[clamp(14px,9cqw,40px)] rounded-full bg-white/60 opacity-0 shadow-[0_1px_6px_rgba(0,0,0,0.28)] ring-1 ring-black/10`;

const TAP_RIPPLE_CLASSNAME = tw`absolute left-0 top-0 -ml-[clamp(7px,4.5cqw,20px)] -mt-[clamp(7px,4.5cqw,20px)] size-[clamp(14px,9cqw,40px)] rounded-full border border-black/25 opacity-0`;

function Cursor() {
  return (
    <svg
      {...screenTrackProps(SCREEN_TRACKS.pointerBody)}
      viewBox="0 0 16 23"
      className={CURSOR_CLASSNAME}
    >
      <path
        d="M1 1v17.5l4.6-4.2 3.1 7.1 2.9-1.3-3-6.9h5.9z"
        fill="#111"
        stroke="#fff"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The cursor of a desktop, or the fingertip of a touch screen, moved by the screen's timeline. */
export function ScreenPointer({ kind }: { kind: "cursor" | "touch" }) {
  const isCursor = kind === "cursor";

  return (
    <div
      {...screenTrackProps(SCREEN_TRACKS.pointerX)}
      className="pointer-events-none absolute left-0 top-0 z-10"
    >
      <div {...screenTrackProps(SCREEN_TRACKS.pointerY)} className="relative">
        <span
          {...screenTrackProps(SCREEN_TRACKS.ripple)}
          className={isCursor ? CLICK_RIPPLE_CLASSNAME : TAP_RIPPLE_CLASSNAME}
        />
        {isCursor ? (
          <Cursor />
        ) : (
          <span
            {...screenTrackProps(SCREEN_TRACKS.pointerBody)}
            className={FINGER_CLASSNAME}
          />
        )}
      </div>
    </div>
  );
}
