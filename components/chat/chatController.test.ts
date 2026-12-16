import { describe, expect, it } from "vitest";

import {
  appendMessage,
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
    expect(parseStompMessage('{"senderId":"a","content":"hi","dateSent":"2026-10-27T10:00:00.5","sessionId":"a_b"}')).toEqual({
      senderId: "a",
      content: "hi",
      dateSent: "2026-10-27T10:00:00.5Z",
      sessionId: "a_b",
    });
    expect(parseStompMessage('{"senderId":"a","content":"hi","dateSent":"2026-10-27T10:00:00Z","sessionId":"a_b"}')?.dateSent).toBe(
      "2026-10-27T10:00:00Z",
    );
    expect(parseStompMessage("not json")).toBeNull();
    expect(parseStompMessage('{"senderId":"a","content":"hi","dateSent":"2026-10-27T10:00:00Z"}')).toBeNull();
  });

  it("files a received message, own echoes included, under its session and opens unknown sessions", () => {
    const message = { senderId: "me", content: "hey", dateSent: "2026-10-03T10:00:00Z" };
    const known = [{ sessionId: "a_me", corespondentName: "A", messages: [] }];
    expect(receiveMessage(known, { ...message, sessionId: "a_me" })[0].messages).toEqual([message]);
    expect(receiveMessage(known, { ...message, sessionId: "b_me" })).toEqual([
      { sessionId: "b_me", corespondentName: "", messages: [message] },
      known[0],
    ]);
  });

  it("takes refetched conversations and keeps only just-opened empty ones from before", () => {
    const fresh = [conversations[1]];
    expect(mergeConversations(fresh, conversations)).toEqual([conversations[2], conversations[1]]);
  });
});
