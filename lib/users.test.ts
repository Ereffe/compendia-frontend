import { describe, expect, it } from "vitest";

import { isValidUserId } from "./users";

describe("isValidUserId", () => {
    it("accepts a UUID and rejects anything else", () => {
        expect(isValidUserId("3f2b8c1e-6a4d-4e2f-9b7a-1c2d3e4f5a6b")).toBe(true);
        expect(isValidUserId("q2wfWe")).toBe(false);
    });
});
