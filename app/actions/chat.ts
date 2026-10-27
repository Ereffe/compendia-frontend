"use server";

import { unstable_rethrow } from "next/navigation";

import type { ChatConversation } from "@/components/chat/chatController";
import { toErrorKey } from "@/lib/graphqlErrors";
import { fetchConversations } from "@/lib/server/chat";
import { getAccessToken } from "@/lib/server/session";
import type { ActionResult } from "@/types/articles";

// The one place a token reaches the browser (ADR-2): only for the chat's STOMP CONNECT frame, never stored.
export async function getChatTokenAction(): Promise<ActionResult<string>> {
    const accessToken = await getAccessToken();
    return accessToken ? { ok: true, data: accessToken } : { ok: false, error: "notSignedIn" };
}

export async function getConversationsAction(): Promise<ActionResult<ChatConversation[]>> {
    const accessToken = await getAccessToken();
    if (!accessToken) return { ok: false, error: "notSignedIn" };
    try {
        return { ok: true, data: await fetchConversations(accessToken) };
    } catch (error) {
        unstable_rethrow(error);
        console.error("getConversationsAction failed:", error);
        return { ok: false, error: toErrorKey(error, "generic") };
    }
}
