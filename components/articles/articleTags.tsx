"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";

import { generateArticleTagsAction } from "@/app/actions/articles";
import { Button } from "@/components/ui/button";
import { articleFiltersHref } from "@/lib/articleFilters";
import type { ErrorKey } from "@/types/errors";

type ArticleTagsProps = Readonly<{ articleId: string; tags: string[]; isAuthor: boolean }>;

export default function ArticleTags({ articleId, tags, isAuthor }: ArticleTagsProps) {
  const t = useTranslations("tags");
  const tErrors = useTranslations("errors");
  const router = useRouter();
  const [error, setError] = useState<ErrorKey | null>(null);
  const [isPending, startTransition] = useTransition();

  if (tags.length === 0 && !isAuthor) return null;

  const generate = () =>
    startTransition(async () => {
      const result = await generateArticleTagsAction(articleId);
      setError(result.ok ? null : result.error);
      if (result.ok) router.refresh();
    });

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {tags.length > 0 ? (
        <ul aria-label={t("label")} className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag}>
              <Link
                href={articleFiltersHref({ sort: "newest", level: null, authorRole: null, tag })}
                className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-muted-foreground hover:text-foreground"
              >
                #{tag}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {isAuthor ? (
        <Button type="button" variant="ghost" size="xs" className="px-1.5 text-muted-foreground" disabled={isPending} onClick={generate}>
          <Sparkles aria-hidden />
          {isPending ? t("generating") : t(tags.length > 0 ? "regenerate" : "generate")}
        </Button>
      ) : null}
      {error ? (
        <p role="alert" className="w-full text-xs text-destructive">
          {tErrors(error)}
        </p>
      ) : null}
    </div>
  );
}
