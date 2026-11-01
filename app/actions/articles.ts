"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";

import { articleImages } from "@/lib/articleContent";
import { withNotice } from "@/lib/notices";
import { isTagsUnavailable, toErrorKey, toReferenceErrorKey } from "@/lib/graphqlErrors";
import { articleIdSchema, createArticleSchema, editArticleSchema } from "@/lib/schemas";
import { parseInput } from "@/lib/validation";
import { type Vote, voteSchema } from "@/lib/votes";
import { authedMutate, getAccessToken } from "@/lib/server/session";
import {
    ADD_ARTICLE_MUTATION,
    DELETE_ARTICLE_MUTATION,
    EDIT_ARTICLE_MUTATION,
    GENERATE_ARTICLE_TAGS_MUTATION,
    LINK_ASSET_MUTATION,
    RATE_ARTICLE_MUTATION,
    UNRATE_ARTICLE_MUTATION,
} from "@/services/graphql/articles";
import type { ActionError, ActionResult, ArticleComplexity } from "@/types/articles";

export type CreateArticleInput = {
    title: string;
    content: string;
    complexity: ArticleComplexity;
    references: string[];
    uploadedImages: string[];
};

export async function createArticleAction(input: CreateArticleInput): Promise<ActionError> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };

    const parsed = parseInput(createArticleSchema, input, "createArticleFailed");
    if (!parsed.ok) return parsed;
    const { title, content, complexity, references, uploadedImages } = parsed.data;

    let articleId: string;
    try {
        const data = await authedMutate(accessToken, ADD_ARTICLE_MUTATION, {
            title,
            content,
            complexity,
            references: references.length > 0 ? references : null,
        });
        articleId = data.addArticle.id;
    } catch (error) {
        unstable_rethrow(error);
        console.error("createArticleAction failed:", error);
        return { ok: false, error: toReferenceErrorKey(error) ?? toErrorKey(error, "createArticleFailed") };
    }
    await linkArticleImages(accessToken, articleId, content, uploadedImages);

    revalidateArticleLists();
    // redirect() throws, so it must stay outside the try/catch above.
    redirect(withNotice(`/articles/${articleId}`, "articleCreated"));
}

// The monthly backend cleanup deletes unlinked uploads. Linking moves an image, so only this editor's uploads are linked.
async function linkArticleImages(accessToken: string, articleId: string, content: string, uploadedImages: string[]) {
    const uploaded = new Set(uploadedImages.map((id) => id.toLowerCase()));
    for (const { id, name } of articleImages(content).filter((image) => uploaded.has(image.id))) {
        try {
            await authedMutate(accessToken, LINK_ASSET_MUTATION, { id, name, articleId });
        } catch (error) {
            unstable_rethrow(error);
            console.error(`Linking image ${id} to article ${articleId} failed:`, error);
        }
    }
}

const revalidateArticleLists = () => {
    revalidatePath("/articles");
    revalidatePath("/all-articles/[page]", "page");
};

export type EditArticleInput = {
    title: string;
    content: string;
    complexity: ArticleComplexity;
    references: string[] | null;
    uploadedImages: string[];
};

export async function editArticleAction(articleId: string, input: EditArticleInput): Promise<ActionError> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };
    if (!articleIdSchema.safeParse(articleId).success) return { ok: false, error: "notFound" };

    const parsed = parseInput(editArticleSchema, input, "editArticleFailed");
    if (!parsed.ok) return parsed;
    const { title, content, complexity, references, uploadedImages } = parsed.data;

    try {
        await authedMutate(accessToken, EDIT_ARTICLE_MUTATION, {
            articleId,
            title,
            content,
            complexity,
            references,
        });
    } catch (error) {
        unstable_rethrow(error);
        console.error("editArticleAction failed:", error);
        return { ok: false, error: toReferenceErrorKey(error) ?? toErrorKey(error, "editArticleFailed") };
    }
    await linkArticleImages(accessToken, articleId, content, uploadedImages);

    revalidatePath(`/articles/${articleId}`);
    revalidateArticleLists();
    redirect(withNotice(`/articles/${articleId}`, "articleSaved"));
}

export async function deleteArticleAction(articleId: string): Promise<ActionError> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };
    if (!articleIdSchema.safeParse(articleId).success) return { ok: false, error: "notFound" };

    try {
        const data = await authedMutate(accessToken, DELETE_ARTICLE_MUTATION, { articleId });
        if (!data.deleteArticle) return { ok: false, error: "deleteArticleFailed" };
    } catch (error) {
        unstable_rethrow(error);
        console.error("deleteArticleAction failed:", error);
        return { ok: false, error: toErrorKey(error, "deleteArticleFailed") };
    }

    revalidatePath(`/articles/${articleId}`);
    revalidateArticleLists();
    redirect(withNotice("/articles", "articleDeleted"));
}

export async function rateArticleAction(articleId: string, vote: Vote): Promise<ActionResult<null>> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };
    if (!articleIdSchema.safeParse(articleId).success) return { ok: false, error: "notFound" };
    if (!voteSchema.safeParse(vote).success) return { ok: false, error: "rateArticleFailed" };

    try {
        if (vote === null) await authedMutate(accessToken, UNRATE_ARTICLE_MUTATION, { articleId });
        else await authedMutate(accessToken, RATE_ARTICLE_MUTATION, { articleId, positive: vote });
        return { ok: true, data: null };
    } catch (error) {
        unstable_rethrow(error);
        console.error("rateArticleAction failed:", error);
        return { ok: false, error: toErrorKey(error, "rateArticleFailed") };
    }
}

export async function generateArticleTagsAction(articleId: string): Promise<ActionResult<string[]>> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };
    if (!articleIdSchema.safeParse(articleId).success) return { ok: false, error: "notFound" };

    try {
        return { ok: true, data: (await authedMutate(accessToken, GENERATE_ARTICLE_TAGS_MUTATION, { articleId })).generateArticleTags.tags };
    } catch (error) {
        unstable_rethrow(error);
        console.error("generateArticleTagsAction failed:", error);
        return { ok: false, error: isTagsUnavailable(error) ? "tagsUnavailable" : toErrorKey(error, "generateTagsFailed") };
    }
}
