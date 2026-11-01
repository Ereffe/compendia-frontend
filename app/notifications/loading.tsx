import { useTranslations } from "next-intl";

import { LoadingRegion, Skeleton } from "@/components/skeletons";

export default function NotificationsLoading() {
  const t = useTranslations("common");

  return (
    <LoadingRegion label={t("loading")}>
      <section className="container-page pb-6 pt-10 sm:pt-14">
        <div className="space-y-4 border-b border-border pb-6">
          <Skeleton className="h-10 w-56 sm:h-12" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>
        <div className="max-w-3xl">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex justify-between gap-4 border-b border-border py-4">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
      </section>
    </LoadingRegion>
  );
}
