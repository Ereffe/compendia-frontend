import { z } from "zod";

export const COMMENT_SORTS = ["newest", "oldest", "top"] as const;
export type CommentSort = (typeof COMMENT_SORTS)[number];

export const commentSortSchema = z.enum(COMMENT_SORTS);

export const COMMENT_SORT_VARIABLES: Record<CommentSort, { commentsSortBy: string; commentsAscending: boolean }> = {
    newest: { commentsSortBy: "datePosted", commentsAscending: false },
    oldest: { commentsSortBy: "datePosted", commentsAscending: true },
    top: { commentsSortBy: "rating", commentsAscending: false },
};

export const parseCommentSort = (value: string | string[] | undefined): CommentSort => {
    const parsed = commentSortSchema.safeParse(Array.isArray(value) ? value[0] : value);
    return parsed.success ? parsed.data : "newest";
};

export const commentsHref = (articleId: string, sort: CommentSort, pageNumber = 1) => {
    const params = new URLSearchParams();
    if (sort !== "newest") params.set("comments", sort);
    if (pageNumber > 1) params.set("commentsPage", String(pageNumber));
    const query = params.toString();
    return query ? `/articles/${articleId}?${query}` : `/articles/${articleId}`;
};
