import { describe, expect, it } from "vitest";

import { articleFiltersHref, parseArticleFilters } from "./articleFilters";

const defaults = { sort: "newest", level: null, authorRole: null, tag: null } as const;

describe("parseArticleFilters", () => {
    it("defaults to newest without filters", () => {
        expect(parseArticleFilters({})).toEqual(defaults);
    });

    it("accepts known values and ignores the rest", () => {
        expect(parseArticleFilters({ sort: "top", level: "complex", author: "professor", tag: " AI " })).toEqual({
            sort: "top",
            level: "COMPLEX",
            authorRole: "PROFESSOR",
            tag: "ai",
        });
        expect(parseArticleFilters({ sort: ["mostRated", "top"], level: "HARD", author: "admin", tag: "  " })).toEqual({
            ...defaults,
            sort: "mostRated",
        });
        expect(parseArticleFilters({ sort: "rating" }).sort).toBe("newest");
    });
});

describe("articleFiltersHref", () => {
    it("leaves defaults out of the URL", () => {
        expect(articleFiltersHref(defaults)).toBe("/articles");
        expect(articleFiltersHref({ ...defaults, sort: "top", level: "SIMPLE" })).toBe("/articles?sort=top&level=SIMPLE");
        expect(articleFiltersHref({ ...defaults, authorRole: "STUDENT", tag: "machine learning" })).toBe(
            "/articles?author=student&tag=machine+learning",
        );
    });

    it("round-trips through parseArticleFilters", () => {
        const filters = { sort: "followed", level: "INTERMEDIATE", authorRole: "PROFESSOR", tag: "r&d" } as const;
        const params = Object.fromEntries(new URL(articleFiltersHref(filters), "http://x").searchParams);
        expect(parseArticleFilters(params)).toEqual(filters);
    });
});
