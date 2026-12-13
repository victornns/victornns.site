import { joinClassNames, tw } from "@/lib/tailwind";

const AVATAR_CLASSNAME = tw`flex aspect-square shrink-0 items-center justify-center rounded-full bg-red-700 font-semibold text-white`;

type MailSenderProps = {
  name: string;
  /** Line under the name, e.g. "to me". */
  recipient: string;
  /** Sizes the avatar and the text for the client it sits in. */
  className: string;
};

/** Who sent the open message, with their initial as the avatar. */
export function MailSender({ name, recipient, className }: MailSenderProps) {
  return (
    <div className={joinClassNames("flex items-center gap-[0.7em]", className)}>
      <span className={joinClassNames(AVATAR_CLASSNAME, "w-[2.4em]")}>
        {name.charAt(0)}
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-semibold text-neutral-800">
          {name}
        </span>
        <span className="block truncate text-neutral-500">{recipient}</span>
      </span>
    </div>
  );
}
