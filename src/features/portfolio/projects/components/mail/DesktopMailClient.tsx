import type { MailClientOptions } from "@/content/projects";
import type { MailClientLabels } from "@/content/projects/mockupLabels";
import { MailSender } from "@/features/portfolio/projects/components/mail/MailSender";
import { joinClassNames, tw } from "@/lib/tailwind";

import type { ReactNode } from "react";

const SIDEBAR_SHARE = 0.18;
const INBOX_SHARE = 0.25;

/** Share of the screen's width left to the open message, so its screenshot is sized for it. */
export const DESKTOP_MAIL_PANE_SHARE = 1 - SIDEBAR_SHARE - INBOX_SHARE;

const COMPOSE_CLASSNAME = tw`mb-[1cqw] truncate rounded-[1cqw] bg-neutral-800 px-[1.2cqw] py-[1cqw] text-center font-semibold text-white`;

const FOLDER_CLASSNAME = tw`truncate rounded-[0.8cqw] px-[1.2cqw] py-[0.6cqw]`;

const ROW_CLASSNAME = tw`border-b border-neutral-200 px-[1.2cqw] py-[1cqw] leading-snug`;

type DesktopMailClientProps = {
  mail: MailClientOptions;
  labels: MailClientLabels;
  /** The open message's body. */
  children: ReactNode;
};

/** The open message first, then the ones around it, so it's always in view. */
function listFromOpen({ inbox, open }: MailClientOptions) {
  return [...inbox.slice(open), ...inbox.slice(0, open)];
}

/** A generic webmail: folders, the inbox list and the open message. */
export function DesktopMailClient({
  mail,
  labels,
  children,
}: DesktopMailClientProps) {
  const messages = listFromOpen(mail);
  const [message] = messages;
  const folders = [
    labels.inbox,
    labels.starred,
    labels.sent,
    labels.drafts,
    labels.spam,
  ];

  return (
    <div className="absolute inset-0 [container-type:inline-size]">
      <div className="flex h-full flex-col bg-white text-[1.45cqw] text-neutral-600">
        <div className="flex shrink-0 items-center gap-[1.5cqw] border-b border-neutral-200 bg-neutral-50 px-[1.5cqw] py-[0.9cqw]">
          <span className="w-[13%] truncate text-[1.8cqw] font-semibold text-neutral-800">
            {labels.appName}
          </span>
          <span className="w-2/5 truncate rounded-full bg-neutral-200 px-[1.6cqw] py-[0.5cqw] text-neutral-500">
            {labels.search}
          </span>
        </div>

        <div className="flex min-h-0 flex-1">
          <div
            className="flex shrink-0 flex-col gap-[0.3cqw] bg-neutral-50 p-[1cqw]"
            style={{ width: `${SIDEBAR_SHARE * 100}%` }}
          >
            <span className={COMPOSE_CLASSNAME}>{labels.compose}</span>
            {folders.map((folder, index) => (
              <span
                key={folder}
                className={joinClassNames(
                  FOLDER_CLASSNAME,
                  index === 0 && "bg-neutral-200 font-semibold",
                )}
              >
                {folder}
              </span>
            ))}
          </div>

          <div
            className="shrink-0 overflow-hidden border-x border-neutral-200"
            style={{ width: `${INBOX_SHARE * 100}%` }}
          >
            {messages.map(({ sender, subject, preview }, index) => (
              <div
                key={subject}
                className={joinClassNames(
                  ROW_CLASSNAME,
                  index === 0 && "bg-neutral-200",
                )}
              >
                <p className="truncate font-semibold text-neutral-800">
                  {sender}
                </p>
                <p className="truncate text-neutral-800">{subject}</p>
                <p className="truncate text-neutral-500">{preview}</p>
              </div>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="shrink-0 space-y-[0.8cqw] border-b border-neutral-200 px-[1.8cqw] py-[1.2cqw]">
              <p className="truncate text-[2cqw] font-semibold text-neutral-900">
                {message.subject}
              </p>
              <MailSender
                name={message.sender}
                recipient={labels.recipient}
                className="text-[1.4cqw]"
              />
            </div>
            <div className="relative flex-1">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
