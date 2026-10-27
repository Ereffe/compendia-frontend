"use client";

import { Client } from "@stomp/stompjs";
import { ArrowLeft, Plus, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { getChatTokenAction, getConversationsAction } from "@/app/actions/chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import UserAvatar from "@/components/userAvatar";
import getBrowserClient from "@/lib/apolloBrowser";
import { chatBrokerUrl } from "@/lib/config";
import { SESSION_EXPIRED_PATH } from "@/lib/graphqlErrors";
import { cn } from "@/lib/utils";
import { USER_QUERY } from "@/services/graphql/users";
import {
  appendMessage,
  lastMessage,
  mergeConversations,
  nameConversation,
  otherParticipant,
  parseStompMessage,
  receiveMessage,
  sortByLastMessage,
  type ChatConversation,
} from "./chatController";

const dateTimeFormat = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } as const;

type ChatProps = Readonly<{
  currentUserId: string;
  initialConversations: ChatConversation[];
  openedSessionId: string | null;
}>;

export default function Chat({ currentUserId, initialConversations, openedSessionId }: ChatProps) {
  const t = useTranslations("chat");
  const format = useFormatter();
  const router = useRouter();
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedId, setSelectedId] = useState<string | null>(openedSessionId);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");
  const [sendFailed, setSendFailed] = useState(false);
  const clientRef = useRef<Client | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const selected = conversations.find((conversation) => conversation.sessionId === selectedId);
  const unnamedSessionId = conversations.find((conversation) => !conversation.corespondentName)?.sessionId;

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [selectedId, selected?.messages.length]);

  useEffect(() => {
    let connectedBefore = false;
    const client = new Client({
      brokerURL: chatBrokerUrl,
      reconnectDelay: 5000,
      beforeConnect: async (stomp) => {
        stomp.connectHeaders = {};
        // stompjs stops retrying if this throws (e.g. offline); without headers CONNECT fails and the normal retry runs.
        try {
          const token = await getChatTokenAction();
          if (!token.ok) {
            void stomp.deactivate();
            router.replace(SESSION_EXPIRED_PATH);
            return;
          }
          stomp.connectHeaders = { Authorization: `Bearer ${token.data}` };
        } catch {}
      },
      onConnect: () => {
        setStatus("connected");
        if (connectedBefore) {
          void getConversationsAction().then((fresh) => {
            if (fresh.ok) setConversations((current) => mergeConversations(fresh.data, current));
          });
        }
        connectedBefore = true;
        client.subscribe("/user/queue/messages", (frame) => {
          const message = parseStompMessage(frame.body);
          if (message) setConversations((current) => receiveMessage(current, currentUserId, message));
        });
        client.subscribe("/user/queue/errors", () => setSendFailed(true));
      },
      onWebSocketClose: () => setStatus("disconnected"),
    });
    clientRef.current = client;
    client.activate();
    return () => {
      void client.deactivate();
    };
  }, [currentUserId, router]);

  useEffect(() => {
    if (!unnamedSessionId) return;
    void getBrowserClient()
      .query({ query: USER_QUERY, variables: { id: otherParticipant(unnamedSessionId, currentUserId) } })
      .then(({ data }) => data?.getUserById.name ?? "?", () => "?")
      .then((name) => setConversations((current) => nameConversation(current, unnamedSessionId, name)));
  }, [unnamedSessionId, currentUserId]);

  const send = () => {
    const client = clientRef.current;
    if (!selected || !client?.connected || !draft.trim()) {
      return;
    }
    client.publish({
      destination: "/app/chat",
      headers: { SESSION_ID: selected.sessionId },
      body: JSON.stringify({ content: draft.trim() }),
    });
    const message = { senderId: currentUserId, content: draft, dateSent: new Date().toISOString() };
    setConversations((current) => appendMessage(current, selected.sessionId, message));
    setDraft("");
    setSendFailed(false);
  };

  const preview = (conversation: ChatConversation) => {
    const message = lastMessage(conversation);
    if (!message) {
      return t("noMessages");
    }
    return message.senderId === currentUserId ? t("youPrefix", { text: message.content }) : message.content;
  };

  return (
    <div className="sheet grid h-[min(44rem,calc(100dvh-14rem))] min-h-112 overflow-hidden md:grid-cols-[20rem_1fr]">
      <nav aria-label={t("conversations")} className={cn("min-h-0 flex-col md:flex md:border-r md:border-border", selected ? "hidden" : "flex")}>
        <div className="flex items-center justify-between gap-2 border-b border-border py-2 pl-4 pr-2">
          <h2 className="text-sm font-semibold">{t("conversations")}</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/users">
              <Plus />
              {t("newConversation")}
            </Link>
          </Button>
        </div>
        {conversations.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm leading-6 text-muted-foreground">{t("empty")}</p>
        ) : null}
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {sortByLastMessage(conversations).map((conversation) => {
            const message = lastMessage(conversation);
            return (
              <li key={conversation.sessionId}>
                <button
                  type="button"
                  onClick={() => setSelectedId(conversation.sessionId)}
                  aria-current={conversation.sessionId === selectedId ? "true" : undefined}
                  className="flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left transition-colors hover:bg-accent aria-current:bg-accent"
                >
                  <UserAvatar name={conversation.corespondentName} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{conversation.corespondentName}</span>
                      {message ? (
                        <time dateTime={message.dateSent} className="shrink-0 text-xs text-muted-foreground">
                          {format.dateTime(new Date(message.dateSent), { day: "numeric", month: "short" })}
                        </time>
                      ) : null}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">{preview(conversation)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {selected ? (
        <section aria-labelledby="chat-thread-title" className="flex min-h-0 flex-col">
          <header className="flex items-center gap-3 border-b border-border px-4 py-2.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="-ml-2 md:hidden"
              onClick={() => setSelectedId(null)}
              aria-label={t("back")}
            >
              <ArrowLeft />
            </Button>
            <UserAvatar name={selected.corespondentName} size={32} />
            <h2 id="chat-thread-title" className="truncate text-sm font-semibold">
              {selected.corespondentName}
            </h2>
          </header>

          <div
            ref={logRef}
            role="log"
            aria-label={t("historyLabel", { name: selected.corespondentName })}
            className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 py-4"
          >
            {selected.messages.length === 0 ? (
              <p className="m-auto text-sm text-muted-foreground">{t("noMessages")}</p>
            ) : null}
            {selected.messages.map((message, index) => {
              const mine = message.senderId === currentUserId;
              return (
                <div key={index} className={cn("flex max-w-[80%] flex-col gap-1", mine ? "items-end self-end" : "items-start self-start")}>
                  <p
                    className={cn(
                      "whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-6 wrap-anywhere",
                      mine ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted text-foreground",
                    )}
                  >
                    {message.content}
                  </p>
                  <time dateTime={message.dateSent} className="px-1 text-xs text-muted-foreground">
                    {format.dateTime(new Date(message.dateSent), dateTimeFormat)}
                  </time>
                </div>
              );
            })}
          </div>

          {status === "disconnected" ? (
            <p role="status" className="border-t border-border px-4 py-2 text-sm text-muted-foreground">
              {t("disconnected")}
            </p>
          ) : null}
          {sendFailed ? (
            <p role="alert" className="border-t border-border px-4 py-2 text-sm text-destructive">
              {t("sendFailed")}
            </p>
          ) : null}
          <form
            className="flex items-end gap-2 border-t border-border p-3"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <label htmlFor="chat-draft" className="sr-only">
              {t("messageLabel")}
            </label>
            <Textarea
              id="chat-draft"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder={t("placeholder")}
              rows={1}
              className="max-h-40 min-h-10 resize-none"
            />
            <Button type="submit" size="icon" className="size-10 shrink-0" disabled={!draft.trim() || status !== "connected"} aria-label={t("send")}>
              <SendHorizontal />
            </Button>
          </form>
        </section>
      ) : (
        <p className="m-auto hidden px-6 text-center text-sm text-muted-foreground md:block">
          {conversations.length > 0 ? t("selectConversation") : null}
        </p>
      )}
    </div>
  );
}
