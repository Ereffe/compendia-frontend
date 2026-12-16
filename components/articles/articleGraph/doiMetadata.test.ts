import { CombinedGraphQLErrors } from "@apollo/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { clearDoiRecordCache, fetchDoiRecord, toDoiRecord } from "./doiMetadata";

const query = vi.fn();

vi.mock("@/lib/apolloBrowser", () => ({ default: () => ({ query }) }));

afterEach(() => {
    clearDoiRecordCache();
    vi.clearAllMocks();
    vi.useRealTimers();
});

describe("toDoiRecord", () => {
    it("maps the backend's metadata to a graph node and its references", () => {
        const record = toDoiRecord("10.1/a", {
            title: "TiO<sub>2</sub> nanotubes from\n   <jats:italic>Lactobacillus</jats:italic>  acidophilus",
            authors: ["Wang, J."],
            description: "Patients aged <65 years and >80 years",
            references: [{ doi: "10.1/B" }, { doi: "10.1/b." }, null, { doi: "https://doi.org/10.1/c" }, { doi: "10.1/A" }],
        });

        expect(record).toEqual({
            node: {
                doi: "10.1/a",
                title: "TiO2 nanotubes from Lactobacillus acidophilus",
                authors: ["Wang, J."],
                description: "Patients aged <65 years and >80 years",
                url: "https://doi.org/10.1/a",
            },
            references: ["10.1/b", "10.1/c"],
        });
    });

    it("has no node without a title", () => {
        expect(toDoiRecord("10.1/a", { title: " ", authors: [], description: null, references: null }).node).toBeNull();
    });
});

describe("fetchDoiRecord", () => {
    it("caches a DOI the backend can't resolve as an empty record", async () => {
        query.mockRejectedValue(
            new CombinedGraphQLErrors({ errors: [{ message: "DOI not found", extensions: { classification: "BAD_REQUEST", code: "DOI_NOT_FOUND" } }] }),
        );

        await expect(fetchDoiRecord("10.1/x")).resolves.toEqual({ node: null, references: [] });
        await fetchDoiRecord("10.1/x");
        expect(query).toHaveBeenCalledTimes(1);
    });

    it("retries a failed lookup once and doesn't cache the failure", async () => {
        vi.useFakeTimers();
        query.mockRejectedValue(new TypeError("Failed to fetch"));

        const first = fetchDoiRecord("10.1/x");
        await vi.runAllTimersAsync();
        await expect(first).resolves.toEqual({ node: null, references: [] });
        expect(query).toHaveBeenCalledTimes(2);

        const second = fetchDoiRecord("10.1/x");
        await vi.runAllTimersAsync();
        await second;
        expect(query).toHaveBeenCalledTimes(4);
    });
});
