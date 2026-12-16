import { notFound, redirect } from "next/navigation";
import { describe, expect, it } from "vitest";

import { isNavigationError } from "./navigationError";

const thrownBy = (fn: () => void): unknown => {
    try {
        fn();
    } catch (error) {
        return error;
    }
};

describe("isNavigationError", () => {
    it("recognises Next's redirect and not-found errors and nothing else", () => {
        expect(isNavigationError(thrownBy(() => redirect("/articles/abc123")))).toBe(true);
        expect(isNavigationError(thrownBy(() => notFound()))).toBe(true);
        expect(isNavigationError(new Error("backend down"))).toBe(false);
        expect(isNavigationError(undefined)).toBe(false);
    });
});
