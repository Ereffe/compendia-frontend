import { graphql } from "./generated";

export const NOTIFICATIONS_QUERY = graphql(`
    query Notifications($size: Int!) {
        notifications(page: 0, size: $size) {
            content {
                id
                read
                dateCreated
                author {
                    name
                }
                article {
                    id
                    title
                }
            }
        }
    }
`);

export const UNREAD_NOTIFICATION_COUNT_QUERY = graphql(`
    query UnreadNotificationCount {
        unreadNotificationCount
    }
`);

export const MARK_NOTIFICATION_READ_MUTATION = graphql(`
    mutation MarkNotificationRead($id: ID!) {
        markNotificationRead(id: $id)
    }
`);

export const MARK_ALL_NOTIFICATIONS_READ_MUTATION = graphql(`
    mutation MarkAllNotificationsRead {
        markAllNotificationsRead
    }
`);
