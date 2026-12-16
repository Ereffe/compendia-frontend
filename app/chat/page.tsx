import { getTranslations } from "next-intl/server";

import Chat from "@/components/chat/chat";
import { openConversation } from "@/components/chat/chatController";
import { fetchConversations, fetchSessionWith } from "@/lib/server/chat";
import { getCurrentUserId, requireAccessToken } from "@/lib/server/session";
import { isValidUserId } from "@/lib/users";

export default async function ChatPage({ searchParams }: Readonly<{ searchParams: Promise<{ with?: string | string[] }> }>) {
  const { with: partnerId } = await searchParams;
  const accessToken = await requireAccessToken();
  const currentUserId = (await getCurrentUserId()) ?? "";
  const canOpen = typeof partnerId === "string" && isValidUserId(partnerId) && partnerId !== currentUserId;
  const [conversations, opened] = await Promise.all([
    fetchConversations(accessToken),
    canOpen ? fetchSessionWith(partnerId, accessToken) : null,
  ]);
  const t = await getTranslations("chat");

  return (
    <section className="container-page flex flex-col gap-6 pb-6 pt-10 sm:pt-14">
      <h1 className="title-page">{t("title")}</h1>
      <Chat
        key={opened?.sessionId ?? ""}
        currentUserId={currentUserId}
        initialConversations={opened ? openConversation(conversations, opened) : conversations}
        openedSessionId={opened?.sessionId ?? null}
      />
    </section>
  );
}
