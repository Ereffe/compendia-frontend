import { describe, expect, it } from "vitest";

import { commentsHref, parseCommentSort } from "./commentSort";

describe("commentSort", () => {
    it("falls back to newest for missing or unknown values", () => {
        expect(parseCommentSort(undefined)).toBe("newest");
        expect(parseCommentSort("rating")).toBe("newest");
        expect(parseCommentSort(["top", "oldest"])).toBe("top");
    });

    it("keeps the default sort and the first page out of the URL", () => {
        expect(commentsHref("Abc123", "newest")).toBe("/articles/Abc123");
        expect(commentsHref("Abc123", "oldest")).toBe("/articles/Abc123?comments=oldest");
        expect(commentsHref("Abc123", "top", 3)).toBe("/articles/Abc123?comments=top&commentsPage=3");
        expect(commentsHref("Abc123", "newest", 2)).toBe("/articles/Abc123?commentsPage=2");
    });
});
