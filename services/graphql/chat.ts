import { graphql } from "./generated";

export const CHAT_SESSIONS_QUERY = graphql(`
    query ChatSessions {
        chatSessions {
            sessionId
            corespondentName
        }
    }
`);

export const CHAT_HISTORY_QUERY = graphql(`
    query ChatHistory($sessionId: String!) {
        chatHistory(sessionId: $sessionId) {
            senderId
            content
            dateSent
        }
    }
`);

export const CHAT_SESSION_WITH_QUERY = graphql(`
    query ChatSessionWith($userId: ID!) {
        chatSessionWith(userId: $userId) {
            sessionId
            corespondentName
        }
    }
`);

export const CHAT_PARTNER_QUERY = graphql(`
    query ChatPartner($id: String!) {
        getUserById(id: $id) {
            name
        }
    }
`);
