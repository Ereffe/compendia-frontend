import { getFormatter, getTranslations } from "next-intl/server";

import EmptyState from "@/components/emptyState";
import { MarkAllReadButton, NotificationLink } from "@/components/notifications/notificationActions";
import { authedQuery, requireAccessToken } from "@/lib/server/session";
import { NOTIFICATIONS_QUERY } from "@/services/graphql/notifications";

// shortcut: only the newest page is shown (the backend deletes notifications after 30 days), add pagination if that isn't enough.
const NOTIFICATIONS_PAGE_SIZE = 50;

export default async function NotificationsPage() {
  const accessToken = await requireAccessToken();
  const { content: notifications } = (await authedQuery(accessToken, NOTIFICATIONS_QUERY, { size: NOTIFICATIONS_PAGE_SIZE }))
    .notifications;
  const t = await getTranslations("notifications");
  const format = await getFormatter();

  return (
    <section className="container-page pb-6 pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="title-page">{t("title")}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{t("description")}</p>
        </div>
        {notifications.some((notification) => !notification.read) ? <MarkAllReadButton /> : null}
      </div>

      {notifications.length === 0 ? (
        <EmptyState message={t("empty")} action={{ href: "/users", label: t("findPeople") }} />
      ) : (
        <ul className="max-w-3xl">
          {notifications.map((notification) => (
            <li key={notification.id} className="border-b border-border">
              <NotificationLink id={notification.id} read={notification.read} href={`/articles/${notification.article.id}`}>
                <span className="flex items-baseline justify-between gap-4">
                  <span className="min-w-0 text-sm">
                    {notification.read ? null : <span className="sr-only">{t("unread")} </span>}
                    {t("newArticle", { author: notification.author.name })}{" "}
                    <span className={notification.read ? "" : "font-semibold"}>{notification.article.title}</span>
                  </span>
                  <time dateTime={notification.dateCreated} className="shrink-0 text-xs text-muted-foreground">
                    {format.dateTime(new Date(notification.dateCreated), { day: "numeric", month: "short" })}
                  </time>
                </span>
              </NotificationLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
