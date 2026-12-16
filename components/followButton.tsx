"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/types/articles";
import type { ErrorKey } from "@/types/errors";

type FollowButtonProps = Readonly<{
  following: boolean;
  action: (follow: boolean) => Promise<ActionResult<null>>;
}>;

export default function FollowButton({ following, action }: FollowButtonProps) {
  const t = useTranslations("follow");
  const tErrors = useTranslations("errors");
  const router = useRouter();
  const [error, setError] = useState<ErrorKey | null>(null);
  const [isPending, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      const result = await action(!following);
      setError(result.ok ? null : result.error);
      if (result.ok) router.refresh();
    });

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button type="button" size="sm" variant={following ? "outline" : "default"} disabled={isPending} onClick={toggle}>
        {following ? t("unfollow") : t("follow")}
      </Button>
      {error ? (
        <span role="alert" className="text-xs text-destructive">
          {tErrors(error)}
        </span>
      ) : null}
    </span>
  );
}
