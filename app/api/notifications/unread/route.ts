import { unstable_rethrow } from "next/navigation";

import { authedQuery, getAccessToken } from "@/lib/server/session";
import { UNREAD_NOTIFICATION_COUNT_QUERY } from "@/services/graphql/notifications";

// A route, not a Server Action: the header polls it on every navigation and actions run one at a time.
export async function GET() {
    const accessToken = await getAccessToken();
    if (!accessToken) return new Response(null, { status: 401 });
    try {
        const { unreadNotificationCount } = await authedQuery(accessToken, UNREAD_NOTIFICATION_COUNT_QUERY);
        return Response.json({ count: unreadNotificationCount }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        unstable_rethrow(error);
        console.error("unread notification count failed:", error);
        return new Response(null, { status: 502 });
    }
}
