import { getTranslations } from "next-intl/server";

import Chat from "@/components/chat/chat";
import { getCurrentUserId, requireAccessToken } from "@/lib/server/session";
import { fetchUserById } from "@/lib/server/users";
import { isValidUserId } from "@/lib/users";

export default async function ChatPage({ searchParams }: Readonly<{ searchParams: Promise<{ with?: string | string[] }> }>) {
  const { with: partnerId } = await searchParams;
  const accessToken = await requireAccessToken();
  const currentUserId = (await getCurrentUserId()) ?? "";
  const canOpen = typeof partnerId === "string" && isValidUserId(partnerId) && partnerId !== currentUserId;
  const partner = canOpen ? await fetchUserById(partnerId, accessToken) : null;
  const t = await getTranslations("chat");

  return (
    <section className="container-page flex flex-col gap-6 pb-6 pt-10 sm:pt-14">
      <header>
        <h1 className="title-page">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{t("preview")}</p>
      </header>
      <Chat
        key={partner?.id ?? ""}
        currentUserId={currentUserId}
        partner={partner ? { id: partner.id, name: partner.name } : null}
      />
    </section>
  );
}
