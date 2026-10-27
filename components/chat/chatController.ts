import { z } from "zod";

export type ChatMessage = { senderId: string; content: string; dateSent: string };

export type ChatConversation = { sessionId: string; corespondentName: string; messages: ChatMessage[] };

export const chatSessionId = (userId: string, otherId: string) => [userId, otherId].sort().join("_");

export const lastMessage = (conversation: ChatConversation) => conversation.messages.at(-1);

const lastActivity = (conversation: ChatConversation) => {
  const dateSent = lastMessage(conversation)?.dateSent;
  return dateSent ? Date.parse(dateSent) : Number.POSITIVE_INFINITY;
};

export const sortByLastMessage = (conversations: ChatConversation[]) =>
  [...conversations].sort((a, b) => {
    const left = lastActivity(a);
    const right = lastActivity(b);
    if (left === right) return 0;
    return left < right ? 1 : -1;
  });

export const otherParticipant = (sessionId: string, currentUserId: string) =>
  sessionId.split("_").find((id) => id !== currentUserId) ?? "";

export const openConversation = (
  conversations: ChatConversation[],
  session: Omit<ChatConversation, "messages">,
): ChatConversation[] =>
  conversations.some((conversation) => conversation.sessionId === session.sessionId)
    ? conversations
    : [{ ...session, messages: [] }, ...conversations];

const stompMessageSchema = z.object({ senderId: z.string(), content: z.string(), dateSent: z.string() });

// STOMP bodies carry the backend's UTC LocalDateTime without a zone, unlike the GraphQL DateTime scalar.
const withUtcZone = (date: string) => (/(Z|[+-]\d{2}:\d{2})$/.test(date) ? date : `${date}Z`);

export const parseStompMessage = (body: string): ChatMessage | null => {
  try {
    const parsed = stompMessageSchema.safeParse(JSON.parse(body));
    return parsed.success ? { ...parsed.data, dateSent: withUtcZone(parsed.data.dateSent) } : null;
  } catch {
    return null;
  }
};

export const receiveMessage = (
  conversations: ChatConversation[],
  currentUserId: string,
  message: ChatMessage,
): ChatConversation[] => {
  // The sender's own copy says nothing about its session; this tab already appended it when sending.
  if (message.senderId === currentUserId) return conversations;
  const sessionId = chatSessionId(currentUserId, message.senderId);
  return appendMessage(openConversation(conversations, { sessionId, corespondentName: "" }), sessionId, message);
};

export const mergeConversations = (fresh: ChatConversation[], current: ChatConversation[]): ChatConversation[] => [
  ...current.filter((conversation) => conversation.messages.length === 0 && !fresh.some((f) => f.sessionId === conversation.sessionId)),
  ...fresh,
];

export const nameConversation = (conversations: ChatConversation[], sessionId: string, name: string) =>
  conversations.map((conversation) =>
    conversation.sessionId === sessionId ? { ...conversation, corespondentName: name } : conversation,
  );

export const appendMessage = (
  conversations: ChatConversation[],
  sessionId: string,
  message: ChatMessage,
): ChatConversation[] => {
  const content = message.content.trim();
  if (!content) {
    return conversations;
  }
  return conversations.map((conversation) =>
    conversation.sessionId === sessionId
      ? { ...conversation, messages: [...conversation.messages, { ...message, content }] }
      : conversation,
  );
};
