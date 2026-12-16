"use server";

import { unstable_rethrow } from "next/navigation";

import { toErrorKey } from "@/lib/graphqlErrors";
import { notificationIdSchema } from "@/lib/schemas";
import { authedMutate, getAccessToken } from "@/lib/server/session";
import { MARK_ALL_NOTIFICATIONS_READ_MUTATION, MARK_NOTIFICATION_READ_MUTATION } from "@/services/graphql/notifications";
import type { ActionResult } from "@/types/articles";

export async function markNotificationReadAction(id: string | null): Promise<ActionResult<null>> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };
    if (id !== null && !notificationIdSchema.safeParse(id).success) return { ok: false, error: "markReadFailed" };

    try {
        if (id === null) await authedMutate(accessToken, MARK_ALL_NOTIFICATIONS_READ_MUTATION);
        else await authedMutate(accessToken, MARK_NOTIFICATION_READ_MUTATION, { id });
        return { ok: true, data: null };
    } catch (error) {
        unstable_rethrow(error);
        console.error("markNotificationReadAction failed:", error);
        return { ok: false, error: toErrorKey(error, "markReadFailed") };
    }
}
