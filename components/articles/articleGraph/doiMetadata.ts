import getBrowserClient from "@/lib/apolloBrowser";
import { isNotFoundError } from "@/lib/graphqlErrors";
import type { ScienceArticleMetadataQuery } from "@/services/graphql/generated/graphql";
import { SCIENCE_ARTICLE_METADATA_QUERY } from "@/services/graphql/graph";

import { type DoiRecord, normalizeDoi, toNodeId } from "./articleGraphController";

type Metadata = ScienceArticleMetadataQuery["scienceArticleMetadata"];

// Titles keep Crossref's JATS markup and line breaks (abstracts arrive as plain text). Only real tags are
// removed, so "TiO<sub>2</sub>" becomes "TiO2" and "<65 years" stays.
const cleanTitle = (text: string) => text.replace(/<\/?[a-z][^<>]*>/gi, "").split(/\s/).filter(Boolean).join(" ");

export const toDoiRecord = (doi: string, metadata: Metadata): DoiRecord => {
    const references = new Map<string, string>();
    for (const reference of metadata.references ?? []) {
        const referenceDoi = reference ? normalizeDoi(reference.doi) : "";
        if (referenceDoi) references.set(toNodeId(referenceDoi), referenceDoi);
    }
    references.delete(toNodeId(doi));
    const title = cleanTitle(metadata.title);
    return {
        node: title
            ? {
                  doi,
                  title,
                  authors: metadata.authors,
                  description: metadata.description || null,
                  url: `https://doi.org/${doi}`,
              }
            : null,
        references: [...references.values()],
    };
};

const EMPTY_RECORD: DoiRecord = { node: null, references: [] };
// Keeps a graph's lookups (up to MAX_DOI_LOOKUPS) under the backend's 600 GraphQL queries a minute per IP.
const LOOKUP_SPACING_MS = 150;
const RETRY_DELAY_MS = 1500;
const LOOKUP_TIMEOUT_MS = 20000;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestRecord(doi: string, retries: number): Promise<DoiRecord | null> {
    try {
        const { data } = await getBrowserClient().query({
            query: SCIENCE_ARTICLE_METADATA_QUERY,
            variables: { doi },
            fetchPolicy: "no-cache",
            context: { fetchOptions: { signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS) } },
        });
        return data ? toDoiRecord(doi, data.scienceArticleMetadata) : EMPTY_RECORD;
    } catch (error) {
        if (isNotFoundError(error)) return EMPTY_RECORD;
        if (retries <= 0) return null;
        await delay(RETRY_DELAY_MS);
        return requestRecord(doi, retries - 1);
    }
}

const records = new Map<string, Promise<DoiRecord | null>>();

export async function fetchDoiRecord(doi: string): Promise<DoiRecord> {
    const id = toNodeId(doi);
    let pending = records.get(id);
    if (!pending) {
        pending = Promise.all([requestRecord(doi, 1), delay(LOOKUP_SPACING_MS)]).then(([record]) => record);
        records.set(id, pending);
    }
    const record = await pending;
    if (!record) records.delete(id);
    return record ?? EMPTY_RECORD;
}

export const clearDoiRecordCache = () => records.clear();
