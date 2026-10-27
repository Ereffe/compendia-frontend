import "server-only";

import { unstable_rethrow } from "next/navigation";

import type { ChatConversation } from "@/components/chat/chatController";
import { isNotFoundError } from "@/lib/graphqlErrors";
import { authedQuery } from "@/lib/server/session";
import { CHAT_HISTORY_QUERY, CHAT_SESSION_WITH_QUERY, CHAT_SESSIONS_QUERY } from "@/services/graphql/chat";

// shortcut: one chatHistory request per conversation because chatSessions has no last message; ask the backend for one when chat lists grow.
export async function fetchConversations(accessToken: string): Promise<ChatConversation[]> {
    const { chatSessions } = await authedQuery(accessToken, CHAT_SESSIONS_QUERY);
    return Promise.all(
        chatSessions.map(async (session) => {
            const { chatHistory } = await authedQuery(accessToken, CHAT_HISTORY_QUERY, { sessionId: session.sessionId });
            return { ...session, messages: [...chatHistory].reverse() };
        }),
    );
}

export async function fetchSessionWith(userId: string, accessToken: string) {
    try {
        return (await authedQuery(accessToken, CHAT_SESSION_WITH_QUERY, { userId })).chatSessionWith;
    } catch (error) {
        unstable_rethrow(error);
        if (isNotFoundError(error)) {
            return null;
        }
        throw error;
    }
}
