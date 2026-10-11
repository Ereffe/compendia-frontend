"use client";

import { ArrowLeft, Plus, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import UserAvatar from "@/components/userAvatar";
import { cn } from "@/lib/utils";
import {
  appendMessage,
  lastMessage,
  openConversation,
  sortByLastMessage,
  type ChatConversation,
  type ChatPartner,
} from "./chatController";
import { fakeConversations } from "./chatFakeData";

const dateTimeFormat = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } as const;

type ChatProps = Readonly<{ currentUserId: string; partner: ChatPartner | null }>;

export default function Chat({ currentUserId, partner }: ChatProps) {
  const t = useTranslations("chat");
  const format = useFormatter();
  const [opened] = useState(() =>
    partner
      ? openConversation(fakeConversations(currentUserId), currentUserId, partner)
      : { sessionId: null, conversations: fakeConversations(currentUserId) },
  );
  const [conversations, setConversations] = useState(opened.conversations);
  const [selectedId, setSelectedId] = useState<string | null>(opened.sessionId);
  const [draft, setDraft] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const selected = conversations.find((conversation) => conversation.sessionId === selectedId);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [selectedId, selected?.messages.length]);

  const send = () => {
    if (!selected) {
      return;
    }
    setConversations(
      appendMessage(conversations, selected.sessionId, {
        senderId: currentUserId,
        content: draft,
        dateSent: new Date().toISOString(),
      }),
    );
    setDraft("");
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
            <Button type="submit" size="icon" className="size-10 shrink-0" disabled={!draft.trim()} aria-label={t("send")}>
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
