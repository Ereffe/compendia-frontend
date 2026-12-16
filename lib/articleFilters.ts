import { isKnownComplexity } from "@/lib/articleComplexity";
import { TAG_MAX_LENGTH } from "@/lib/schemas";
import type { ArticleComplexity, ArticleRating } from "@/types/articles";

export const ARTICLE_SORTS = ["newest", "top", "mostRated", "followed"] as const;
export type ArticleSort = (typeof ARTICLE_SORTS)[number];

export const AUTHOR_ROLES = ["STUDENT", "PROFESSOR"] as const;
export type AuthorRole = (typeof AUTHOR_ROLES)[number];

export type ArticleFilters = {
    sort: ArticleSort;
    level: ArticleComplexity | null;
    authorRole: AuthorRole | null;
    tag: string | null;
};

type SearchParam = string | string[] | undefined;

const first = (value: SearchParam) => (Array.isArray(value) ? value[0] : value);

export const parseArticleFilters = (params: {
    sort?: SearchParam;
    level?: SearchParam;
    author?: SearchParam;
    tag?: SearchParam;
}): ArticleFilters => {
    const sort = first(params.sort);
    const level = first(params.level)?.toUpperCase();
    const authorRole = first(params.author)?.toUpperCase();
    // The backend matches tags case-insensitively and stores followed tags lowercased.
    const tag = first(params.tag)?.trim().toLocaleLowerCase("en").slice(0, TAG_MAX_LENGTH);
    return {
        sort: ARTICLE_SORTS.includes(sort as ArticleSort) ? (sort as ArticleSort) : "newest",
        level: level && isKnownComplexity(level) ? level : null,
        authorRole: AUTHOR_ROLES.includes(authorRole as AuthorRole) ? (authorRole as AuthorRole) : null,
        tag: tag || null,
    };
};

export const articleFiltersHref = ({ sort, level, authorRole, tag }: ArticleFilters): string => {
    const params = new URLSearchParams();
    if (sort !== "newest") params.set("sort", sort);
    if (level) params.set("level", level);
    if (authorRole) params.set("author", authorRole.toLowerCase());
    if (tag) params.set("tag", tag);
    const query = params.toString();
    return query ? `/articles?${query}` : "/articles";
};

export const ARTICLE_SORT_FIELDS: Record<Exclude<ArticleSort, "followed">, string> = {
    newest: "datePosted",
    top: "rating",
    mostRated: "ratingCount",
};

export const isRated = (rating: ArticleRating) => rating.positive + rating.negative > 0;
