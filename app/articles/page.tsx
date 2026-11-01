import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { followTagAction } from "@/app/actions/follows";
import ArticleFilters from "@/components/articleFilters";
import ArticleSearchModal from "@/components/articleSearchModal/articleSearchModal";
import FollowButton from "@/components/followButton";
import {
  ARTICLE_SORT_FIELDS,
  type ArticleFilters as Filters,
  articleFiltersHref,
  isRated,
  parseArticleFilters,
} from "@/lib/articleFilters";
import { authedQuery, requireAccessToken } from "@/lib/server/session";
import ArticleCard from "@/components/articleCard";
import EmptyState from "@/components/emptyState";
import { ARTICLES_QUERY, FOLLOWED_TAGS_FEED_QUERY, FOLLOWED_TAGS_QUERY, mapArticleToSearchItem } from "@/services/graphql/articles";
import type { ArticleSearchItem } from "@/types/articles";

const SECTION_SIZE = 6;

async function getArticles(
  accessToken: string,
  { sort, level, authorRole, tag }: Filters,
): Promise<{ articles: ArticleSearchItem[]; followedTags: string[] }> {
  if (sort === "followed") {
    const data = await authedQuery(accessToken, FOLLOWED_TAGS_FEED_QUERY, { size: SECTION_SIZE, withCommentCount: true });
    return { articles: data.followedTagsFeed.content.map(mapArticleToSearchItem), followedTags: data.followedTags };
  }
  const [data, followed] = await Promise.all([
    authedQuery(accessToken, ARTICLES_QUERY, {
      complexity: level,
      page: 0,
      size: SECTION_SIZE,
      sortBy: ARTICLE_SORT_FIELDS[sort],
      ascending: false,
      withCommentCount: true,
      tag,
      authorRole,
    }),
    tag ? authedQuery(accessToken, FOLLOWED_TAGS_QUERY) : null,
  ]);
  const articles = data.articles.content.map(mapArticleToSearchItem);
  return {
    articles: sort === "mostRated" ? articles.filter((article) => isRated(article.rating)) : articles,
    followedTags: followed?.followedTags ?? [],
  };
}

export default async function ArticlesPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ sort?: string | string[]; level?: string | string[]; author?: string | string[]; tag?: string | string[] }> }>) {
  const accessToken = await requireAccessToken();
  const filters = parseArticleFilters(await searchParams);
  const { articles, followedTags } = await getArticles(accessToken, filters);
  const t = await getTranslations("articles");
  const tTags = await getTranslations("tags");

  const tCommon = await getTranslations("common");
  const filtered = filters.level || filters.authorRole || filters.tag;
  let emptyMessage = t("empty");
  if (filters.sort === "followed") emptyMessage = t(followedTags.length > 0 ? "emptyFollowed" : "emptyNoFollowedTags");
  else if (filters.sort !== "newest") emptyMessage = t("emptyRated");
  else if (filtered) emptyMessage = t("emptyFiltered");
  const emptyAction =
    filters.sort === "newest" && !filtered
      ? { href: "/articles/create", label: t("createFirst") }
      : { href: "/articles", label: tCommon("showAllArticles") };
  const tagHref = (tag: string) => articleFiltersHref({ sort: "newest", level: null, authorRole: null, tag });

  return (
    <section id="articles" className="container-page pb-6 pt-10 sm:pt-14">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div className="min-w-0">
          <h1 className="title-page">{t(`titles.${filters.sort}`)}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{t(`descriptions.${filters.sort}`)}</p>
        </div>
        <div className="w-full shrink-0 lg:w-96">
          <ArticleSearchModal articles={articles} />
        </div>
      </div>

      <div className="mb-8 mt-8 flex flex-col gap-4 border-y border-border py-4">
        <ArticleFilters filters={filters} />
        {filters.tag && filters.sort !== "followed" ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4">
            <h2 className="text-sm font-medium text-foreground wrap-anywhere">{tTags("heading", { tag: filters.tag })}</h2>
            <FollowButton following={followedTags.includes(filters.tag)} action={followTagAction.bind(null, filters.tag)} />
            <Link href={articleFiltersHref({ ...filters, tag: null })} className="text-sm text-link underline-offset-4 hover:underline">
              {tTags("clear")}
            </Link>
          </div>
        ) : null}
        {filters.sort === "followed" && followedTags.length > 0 ? (
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-border pt-4 text-sm text-muted-foreground">
            {tTags("following")}
            {followedTags.map((tag) => (
              <Link key={tag} href={tagHref(tag)} className="text-link underline-offset-4 hover:underline">
                #{tag}
              </Link>
            ))}
          </p>
        ) : null}
      </div>

      {articles.length === 0 ? (
        <EmptyState message={emptyMessage} action={emptyAction} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </section>
  );
}
