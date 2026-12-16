import { describe, expect, it } from "vitest";

import { pageWindow, parsePageParam } from "./pagination";

describe("parsePageParam", () => {
    it("converts 1-based URL pages to 0-based API pages", () => {
        expect(parsePageParam("1")).toBe(0);
        expect(parsePageParam("12")).toBe(11);
    });

    it.each(["0", "-1", "abc", "1.5", "", "2abc"])("rejects %j", (value) => {
        expect(parsePageParam(value)).toBeNull();
    });
});

describe("pageWindow", () => {
    it("keeps five pages around the current one, shifted at the edges", () => {
        expect(pageWindow(0, 20)).toEqual({ start: 0, end: 4 });
        expect(pageWindow(10, 20)).toEqual({ start: 8, end: 12 });
        expect(pageWindow(19, 20)).toEqual({ start: 15, end: 19 });
        expect(pageWindow(1, 3)).toEqual({ start: 0, end: 2 });
    });
});
