export type ChatMessage = { senderId: string; content: string; dateSent: string };

export type ChatConversation = { sessionId: string; corespondentName: string; messages: ChatMessage[] };

export type ChatPartner = { id: string; name: string };

export const chatSessionId = (userId: string, otherId: string) => [userId, otherId].sort().join("_");

export const lastMessage = (conversation: ChatConversation) => conversation.messages.at(-1);

const lastActivity = (conversation: ChatConversation) => lastMessage(conversation)?.dateSent ?? "~";

export const sortByLastMessage = (conversations: ChatConversation[]) =>
  [...conversations].sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));

export const openConversation = (conversations: ChatConversation[], currentUserId: string, partner: ChatPartner) => {
  const sessionId = chatSessionId(currentUserId, partner.id);
  if (conversations.some((conversation) => conversation.sessionId === sessionId)) {
    return { sessionId, conversations };
  }
  return { sessionId, conversations: [{ sessionId, corespondentName: partner.name, messages: [] }, ...conversations] };
};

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
