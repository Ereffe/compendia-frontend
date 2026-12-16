import { userIdSchema } from "./schemas";

// shortcut: the backend has no author filter on `articles`, so a profile scans all articles for its author's; upgrade when it adds one (backend-feature-requests.md).
export const ALL_ARTICLES_SIZE = 1000;

// shortcut: only the first page of matches (sorted by name) is shown, add pagination when there are more users than this.
export const SEARCH_USERS_PAGE_SIZE = 100;

export const isValidUserId = (id: string): boolean => userIdSchema.safeParse(id).success;
