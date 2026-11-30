import { joinClassNames, tw } from "@/lib/tailwind";

type ScreenPlaceholderDevice = "desktop" | "tablet" | "phone";

// Everything inside is sized in `em`, so this one `cqw` font size per device
// scales the whole skeleton to the device it sits in.
const DEVICE_SCALES: Record<ScreenPlaceholderDevice, string> = {
  desktop: tw`text-[1cqw]`,
  tablet: tw`text-[1.7cqw]`,
  phone: tw`text-[2.3cqw]`,
};

const ROOT_CLASSNAME = tw`absolute inset-0 overflow-hidden bg-white`;

const BONE_CLASSNAME = tw`block rounded-full bg-neutral-100`;

const STRONG_BONE_CLASSNAME = tw`block rounded-full bg-neutral-200`;

const TITLE_CLASSNAME = tw`line-clamp-2 max-w-[75%] text-[3.4em] font-light leading-tight text-neutral-800`;

const CARD_CLASSNAME = tw`aspect-[4/3] w-[22em] shrink-0 rounded-[1.2em] bg-neutral-100`;

const NAV_LINK_COUNT = 3;
const CARD_COUNT = 3;

function Nav({ compact }: { compact: boolean }) {
  return (
    <div className="flex items-center justify-between px-[4em] pt-[3em]">
      <span
        className={joinClassNames(STRONG_BONE_CLASSNAME, "h-[1.6em] w-[10em]")}
      />
      {compact ? (
        <span className={joinClassNames(BONE_CLASSNAME, "size-[2.4em]")} />
      ) : (
        <span className="flex gap-[2em]">
          {Array.from({ length: NAV_LINK_COUNT }, (_, index) => (
            <span
              key={index}
              className={joinClassNames(BONE_CLASSNAME, "h-[1em] w-[5em]")}
            />
          ))}
        </span>
      )}
    </div>
  );
}

type ScreenPlaceholderProps = {
  /** Headlines the skeleton's hero. */
  title: string;
  device: ScreenPlaceholderDevice;
};

/**
 * Stands in for a missing screenshot: the skeleton of a website headlined by
 * the project title, cropped by the screen like a page that keeps going.
 */
export function ScreenPlaceholder({ title, device }: ScreenPlaceholderProps) {
  return (
    <div className={joinClassNames(ROOT_CLASSNAME, DEVICE_SCALES[device])}>
      <Nav compact={device !== "desktop"} />

      <div className="mt-[9em] px-[7em]">
        <p className={TITLE_CLASSNAME}>{title}</p>
        <span
          className={joinClassNames(BONE_CLASSNAME, "mt-[3em] h-[1.2em] w-1/2")}
        />
        <span
          className={joinClassNames(BONE_CLASSNAME, "mt-[1em] h-[1.2em] w-2/5")}
        />
        <span
          className={joinClassNames(
            STRONG_BONE_CLASSNAME,
            "mt-[3em] h-[3.6em] w-[14em]",
          )}
        />

        <div className="mt-[6em] flex gap-[2.5em]">
          {Array.from({ length: CARD_COUNT }, (_, index) => (
            <span key={index} className={CARD_CLASSNAME} />
          ))}
        </div>
      </div>
    </div>
  );
}
