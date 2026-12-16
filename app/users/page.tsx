import Form from "next/form";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import EmptyState from "@/components/emptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import UserAvatar from "@/components/userAvatar";
import { authedQuery, requireAccessToken } from "@/lib/server/session";
import { SEARCH_USERS_PAGE_SIZE } from "@/lib/users";
import { SEARCH_USERS_QUERY } from "@/services/graphql/users";

export default async function UsersPage({ searchParams }: Readonly<{ searchParams: Promise<{ q?: string | string[] }> }>) {
  const accessToken = await requireAccessToken();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const users = (await authedQuery(accessToken, SEARCH_USERS_QUERY, { search: query, size: SEARCH_USERS_PAGE_SIZE })).searchUsers.content;
  const t = await getTranslations("users");
  const tRoles = await getTranslations("account.roles");

  return (
    <section className="container-page pb-6 pt-10 sm:pt-14">
      <div className="border-b border-border pb-6">
        <h1 className="title-page">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{t("description")}</p>
        <Form action="/users" role="search" className="mt-6 flex max-w-xl gap-3">
          <label htmlFor="user-search" className="sr-only">
            {t("searchLabel")}
          </label>
          <Input id="user-search" name="q" type="search" defaultValue={query} placeholder={t("placeholder")} className="h-10" />
          <Button type="submit" className="h-10">
            {t("submit")}
          </Button>
        </Form>
      </div>

      {users.length === 0 ? (
        <EmptyState message={t("noResults")} action={query.trim() ? { href: "/users", label: t("showAll") } : undefined} />
      ) : (
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((user) => (
            <li key={user.id} className="border-b border-border">
              <Link href={`/users/${user.id}`} className="-mx-2 flex items-center gap-3 rounded-sm px-2 py-4 transition-colors hover:bg-muted">
                <UserAvatar name={user.name} size={40} />
                <span className="min-w-0">
                  <span className="block truncate font-medium text-foreground">{user.name}</span>
                  <span className="block text-xs text-muted-foreground">{tRoles(user.role)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
