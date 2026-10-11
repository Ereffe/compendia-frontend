import { describe, expect, it } from "vitest";

import { appendMessage, chatSessionId, openConversation, sortByLastMessage, type ChatConversation } from "./chatController";

const conversations: ChatConversation[] = [
  { sessionId: "a", corespondentName: "A", messages: [{ senderId: "a", content: "old", dateSent: "2026-10-01T10:00:00Z" }] },
  { sessionId: "b", corespondentName: "B", messages: [{ senderId: "b", content: "new", dateSent: "2026-10-02T10:00:00Z" }] },
  { sessionId: "c", corespondentName: "C", messages: [] },
];

describe("chatController", () => {
  it("sorts conversations by their last message, just-opened empty ones first", () => {
    expect(sortByLastMessage(conversations).map((c) => c.sessionId)).toEqual(["c", "b", "a"]);
  });

  it("builds the same session id from either side", () => {
    expect(chatSessionId("me", "you")).toBe(chatSessionId("you", "me"));
  });

  it("opens a new empty conversation once and reuses an existing one", () => {
    const opened = openConversation(conversations, "me", { id: "zed", name: "Zed" });
    expect(opened.sessionId).toBe("me_zed");
    expect(opened.conversations[0]).toEqual({ sessionId: "me_zed", corespondentName: "Zed", messages: [] });
    expect(openConversation(opened.conversations, "zed", { id: "me", name: "Me" }).conversations).toBe(opened.conversations);
  });

  it("appends a trimmed message to the right conversation and ignores blank ones", () => {
    const message = { senderId: "me", content: "  hi  ", dateSent: "2026-10-03T10:00:00Z" };
    const next = appendMessage(conversations, "c", message);
    expect(next[2].messages).toEqual([{ ...message, content: "hi" }]);
    expect(next[0]).toBe(conversations[0]);
    expect(appendMessage(conversations, "c", { ...message, content: "   " })).toBe(conversations);
  });
});
