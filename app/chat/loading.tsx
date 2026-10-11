import { useTranslations } from "next-intl";

import { LoadingRegion, Skeleton } from "@/components/skeletons";

export default function ChatLoading() {
  const t = useTranslations("common");

  return (
    <LoadingRegion label={t("loading")}>
      <section className="container-page flex flex-col gap-6 pb-6 pt-10 sm:pt-14">
        <div className="space-y-4">
          <Skeleton className="h-10 w-56 sm:h-12" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>
        <div className="sheet grid h-[min(44rem,calc(100dvh-14rem))] min-h-112 overflow-hidden md:grid-cols-[20rem_1fr]">
          <div className="md:border-r md:border-border">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-28" />
            </div>
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 border-b border-border px-4 py-3">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="w-full space-y-2">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3.5 w-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="hidden flex-col gap-3 p-4 md:flex">
            <Skeleton className="h-10 w-2/5 rounded-2xl" />
            <Skeleton className="h-10 w-1/3 self-end rounded-2xl" />
            <Skeleton className="h-16 w-1/2 rounded-2xl" />
          </div>
        </div>
      </section>
    </LoadingRegion>
  );
}
