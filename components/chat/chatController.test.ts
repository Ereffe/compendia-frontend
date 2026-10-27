import { describe, expect, it } from "vitest";

import {
  appendMessage,
  chatSessionId,
  mergeConversations,
  openConversation,
  parseStompMessage,
  receiveMessage,
  sortByLastMessage,
  type ChatConversation,
} from "./chatController";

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
    const opened = openConversation(conversations, { sessionId: "me_zed", corespondentName: "Zed" });
    expect(opened[0]).toEqual({ sessionId: "me_zed", corespondentName: "Zed", messages: [] });
    expect(openConversation(opened, { sessionId: "me_zed", corespondentName: "Zed" })).toBe(opened);
  });

  it("appends a trimmed message to the right conversation and ignores blank ones", () => {
    const message = { senderId: "me", content: "  hi  ", dateSent: "2026-10-03T10:00:00Z" };
    const next = appendMessage(conversations, "c", message);
    expect(next[2].messages).toEqual([{ ...message, content: "hi" }]);
    expect(next[0]).toBe(conversations[0]);
    expect(appendMessage(conversations, "c", { ...message, content: "   " })).toBe(conversations);
  });

  it("parses a STOMP message, reads its zone-less date as UTC and rejects other bodies", () => {
    expect(parseStompMessage('{"senderId":"a","content":"hi","dateSent":"2026-10-27T10:00:00.5"}')).toEqual({
      senderId: "a",
      content: "hi",
      dateSent: "2026-10-27T10:00:00.5Z",
    });
    expect(parseStompMessage('{"senderId":"a","content":"hi","dateSent":"2026-10-27T10:00:00Z"}')?.dateSent).toBe("2026-10-27T10:00:00Z");
    expect(parseStompMessage("not json")).toBeNull();
    expect(parseStompMessage('{"content":"hi"}')).toBeNull();
  });

  it("files a received message under its sender and skips the user's own echo", () => {
    const fromA = { senderId: "a", content: "hey", dateSent: "2026-10-03T10:00:00Z" };
    const known = [{ sessionId: chatSessionId("me", "a"), corespondentName: "A", messages: [] }];
    expect(receiveMessage(known, "me", fromA)[0].messages).toEqual([fromA]);
    expect(receiveMessage([], "me", fromA)).toEqual([{ sessionId: "a_me", corespondentName: "", messages: [fromA] }]);
    expect(receiveMessage(known, "me", { ...fromA, senderId: "me" })).toBe(known);
  });

  it("takes refetched conversations and keeps only just-opened empty ones from before", () => {
    const fresh = [conversations[1]];
    expect(mergeConversations(fresh, conversations)).toEqual([conversations[2], conversations[1]]);
  });
});
