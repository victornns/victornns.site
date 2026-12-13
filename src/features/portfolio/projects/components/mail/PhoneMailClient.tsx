import type { MailClientOptions } from "@/content/projects";
import type { MailClientLabels } from "@/content/projects/mockupLabels";
import { MailSender } from "@/features/portfolio/projects/components/mail/MailSender";
import { ArrowRightIcon } from "@/features/portfolio/ui/icons/ArrowRightIcon";

import type { ReactNode } from "react";

type PhoneMailClientProps = {
  mail: MailClientOptions;
  labels: MailClientLabels;
  /** The open message's body. */
  children: ReactNode;
};

/** A generic phone mail app with a message open, below the phone's island. */
export function PhoneMailClient({
  mail,
  labels,
  children,
}: PhoneMailClientProps) {
  const message = mail.inbox[mail.open];

  return (
    <div className="absolute inset-0 [container-type:inline-size]">
      <div className="flex h-full flex-col bg-white pt-[15cqw]">
        <div className="flex shrink-0 items-center gap-[2cqw] px-[5cqw] py-[2cqw] text-[4.6cqw] text-neutral-600">
          <ArrowRightIcon className="size-[5cqw] rotate-180" />
          <span className="truncate">{labels.inbox}</span>
          <span className="ml-auto font-semibold tracking-widest">•••</span>
        </div>
        <div className="shrink-0 space-y-[2.5cqw] border-b border-neutral-200 px-[5cqw] pb-[3cqw]">
          <p className="line-clamp-2 text-[5.6cqw] font-semibold leading-tight text-neutral-900">
            {message.subject}
          </p>
          <MailSender
            name={message.sender}
            recipient={labels.recipient}
            className="text-[4.2cqw]"
          />
        </div>
        <div className="relative flex-1">{children}</div>
      </div>
    </div>
  );
}
