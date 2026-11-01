"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";

import { markNotificationReadAction } from "@/app/actions/notifications";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ErrorKey } from "@/types/errors";

export const NOTIFICATIONS_READ_EVENT = "compendia:notifications-read";

const announceRead = () => globalThis.dispatchEvent(new Event(NOTIFICATIONS_READ_EVENT));

type NotificationLinkProps = Readonly<{ id: string; read: boolean; href: string; children: React.ReactNode }>;

export function NotificationLink({ id, read, href, children }: NotificationLinkProps) {
  return (
    <Link
      href={href}
      onClick={() => {
        if (!read) void markNotificationReadAction(id).then(announceRead);
      }}
      className={cn(
        "-mx-2 block rounded-sm px-2 py-4 transition-colors hover:bg-muted",
        read ? "text-muted-foreground" : "text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

export function MarkAllReadButton() {
  const t = useTranslations("notifications");
  const tErrors = useTranslations("errors");
  const router = useRouter();
  const [error, setError] = useState<ErrorKey | null>(null);
  const [isPending, startTransition] = useTransition();

  const markAll = () =>
    startTransition(async () => {
      const result = await markNotificationReadAction(null);
      setError(result.ok ? null : result.error);
      if (!result.ok) return;
      announceRead();
      router.refresh();
    });

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={markAll}>
        {t("markAllRead")}
      </Button>
      {error ? (
        <span role="alert" className="text-xs text-destructive">
          {tErrors(error)}
        </span>
      ) : null}
    </span>
  );
}
