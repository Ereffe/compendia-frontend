"use server";

import { unstable_rethrow } from "next/navigation";

import { toErrorKey } from "@/lib/graphqlErrors";
import { tagSchema, userIdSchema } from "@/lib/schemas";
import { authedMutate, getAccessToken } from "@/lib/server/session";
import { FOLLOW_TAG_MUTATION, UNFOLLOW_TAG_MUTATION } from "@/services/graphql/articles";
import { FOLLOW_USER_MUTATION, UNFOLLOW_USER_MUTATION } from "@/services/graphql/users";
import type { ActionResult } from "@/types/articles";

export async function followUserAction(userId: string, follow: boolean): Promise<ActionResult<null>> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };
    if (!userIdSchema.safeParse(userId).success || typeof follow !== "boolean") return { ok: false, error: "followFailed" };

    try {
        if (follow) await authedMutate(accessToken, FOLLOW_USER_MUTATION, { userId });
        else await authedMutate(accessToken, UNFOLLOW_USER_MUTATION, { userId });
        return { ok: true, data: null };
    } catch (error) {
        unstable_rethrow(error);
        console.error("followUserAction failed:", error);
        return { ok: false, error: toErrorKey(error, "followFailed") };
    }
}

export async function followTagAction(tag: string, follow: boolean): Promise<ActionResult<null>> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };
    const parsed = tagSchema.safeParse(tag);
    if (!parsed.success || typeof follow !== "boolean") return { ok: false, error: "followFailed" };

    try {
        if (follow) await authedMutate(accessToken, FOLLOW_TAG_MUTATION, { tag: parsed.data });
        else await authedMutate(accessToken, UNFOLLOW_TAG_MUTATION, { tag: parsed.data });
        return { ok: true, data: null };
    } catch (error) {
        unstable_rethrow(error);
        console.error("followTagAction failed:", error);
        return { ok: false, error: toErrorKey(error, "followFailed") };
    }
}
