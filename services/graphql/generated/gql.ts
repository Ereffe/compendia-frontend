/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n    query Articles(\n        $search: String\n        $complexity: String\n        $page: Int!\n        $size: Int!\n        $sortBy: String\n        $ascending: Boolean\n        $withCommentCount: Boolean!\n        $tag: String\n        $authorRole: Role\n    ) {\n        articles(\n            search: $search\n            complexity: $complexity\n            page: $page\n            size: $size\n            sortBy: $sortBy\n            ascending: $ascending\n            tag: $tag\n            authorRole: $authorRole\n        ) {\n            content {\n                ...ArticleSummary\n            }\n            totalPages\n            totalElements\n            page\n            size\n        }\n    }\n": typeof types.ArticlesDocument,
    "\n    fragment ArticleSummary on Article {\n        id\n        title\n        content\n        datePosted\n        complexity\n        rating {\n            positive\n            negative\n        }\n        author {\n            id\n            name\n        }\n        comments(page: 0, size: 1) @include(if: $withCommentCount) {\n            totalElements\n        }\n    }\n": typeof types.ArticleSummaryFragmentDoc,
    "\n    query FollowedTagsFeed($size: Int!, $withCommentCount: Boolean!) {\n        followedTagsFeed(page: 0, size: $size) {\n            content {\n                ...ArticleSummary\n            }\n        }\n        followedTags\n    }\n": typeof types.FollowedTagsFeedDocument,
    "\n    query FollowedTags {\n        followedTags\n    }\n": typeof types.FollowedTagsDocument,
    "\n    mutation FollowTag($tag: String!) {\n        followTag(tag: $tag)\n    }\n": typeof types.FollowTagDocument,
    "\n    mutation UnfollowTag($tag: String!) {\n        unfollowTag(tag: $tag)\n    }\n": typeof types.UnfollowTagDocument,
    "\n    mutation GenerateArticleTags($articleId: ID!) {\n        generateArticleTags(articleId: $articleId) {\n            id\n            tags\n        }\n    }\n": typeof types.GenerateArticleTagsDocument,
    "\n    query Article(\n        $id: String!\n        $commentsPage: Int!\n        $commentsSize: Int!\n        $commentsSortBy: String!\n        $commentsAscending: Boolean!\n    ) {\n        article(id: $id) {\n            id\n            title\n            content\n            datePosted\n            complexity\n            rating {\n                positive\n                negative\n            }\n            myVote\n            tags\n            comments(page: $commentsPage, size: $commentsSize, sortBy: $commentsSortBy, ascending: $commentsAscending) {\n                content {\n                    id\n                    content\n                    datePosted\n                    editedAt\n                    user {\n                        id\n                        name\n                    }\n                    rating {\n                        positive\n                        negative\n                    }\n                    myVote\n                    parentComment {\n                        id\n                    }\n                }\n                totalElements\n            }\n            references {\n                doi\n                title\n                authors\n                description\n                url\n            }\n            author {\n                id\n                name\n            }\n        }\n    }\n": typeof types.ArticleDocument,
    "\n    query EditableArticle($id: String!) {\n        article(id: $id) {\n            id\n            title\n            content\n            complexity\n            author {\n                id\n            }\n            references {\n                doi\n            }\n        }\n    }\n": typeof types.EditableArticleDocument,
    "\n    mutation AddArticle($title: String!, $content: String!, $complexity: String!, $references: [String!]) {\n        addArticle(title: $title, content: $content, complexity: $complexity, references: $references) {\n            id\n            title\n        }\n    }\n": typeof types.AddArticleDocument,
    "\n    mutation EditArticle($articleId: ID!, $title: String, $content: String, $complexity: String, $references: [String!]) {\n        editArticle(articleId: $articleId, title: $title, content: $content, complexity: $complexity, references: $references) {\n            id\n        }\n    }\n": typeof types.EditArticleDocument,
    "\n    mutation RateArticle($articleId: ID!, $positive: Boolean!) {\n        rateArticle(articleId: $articleId, positive: $positive)\n    }\n": typeof types.RateArticleDocument,
    "\n    mutation UnrateArticle($articleId: ID!) {\n        unrateArticle(articleId: $articleId)\n    }\n": typeof types.UnrateArticleDocument,
    "\n    mutation LinkAsset($id: String!, $name: String!, $articleId: String!) {\n        uploadAssetMetadata(id: $id, name: $name, articleId: $articleId)\n    }\n": typeof types.LinkAssetDocument,
    "\n    mutation DeleteArticle($articleId: ID!) {\n        deleteArticle(articleId: $articleId)\n    }\n": typeof types.DeleteArticleDocument,
    "\n    query ChatSessions {\n        chatSessions {\n            sessionId\n            corespondentName\n        }\n    }\n": typeof types.ChatSessionsDocument,
    "\n    query ChatHistory($sessionId: String!) {\n        chatHistory(sessionId: $sessionId) {\n            senderId\n            content\n            dateSent\n        }\n    }\n": typeof types.ChatHistoryDocument,
    "\n    query ChatSessionWith($userId: ID!) {\n        chatSessionWith(userId: $userId) {\n            sessionId\n            corespondentName\n        }\n    }\n": typeof types.ChatSessionWithDocument,
    "\n    query ChatPartner($id: String!) {\n        getUserById(id: $id) {\n            name\n        }\n    }\n": typeof types.ChatPartnerDocument,
    "\n    mutation AddComment($articleId: ID!, $content: String!, $parentCommentId: Int) {\n        addComment(articleId: $articleId, content: $content, parentCommentId: $parentCommentId) {\n            id\n            content\n            datePosted\n            editedAt\n            user {\n                id\n                name\n            }\n            rating {\n                positive\n                negative\n            }\n            myVote\n            parentComment {\n                id\n            }\n        }\n    }\n": typeof types.AddCommentDocument,
    "\n    mutation EditComment($commentId: Int!, $newContent: String!) {\n        editComment(commentId: $commentId, newContent: $newContent) {\n            id\n            content\n            editedAt\n        }\n    }\n": typeof types.EditCommentDocument,
    "\n    mutation DeleteComment($commentId: Int!) {\n        deleteComment(commentId: $commentId)\n    }\n": typeof types.DeleteCommentDocument,
    "\n    mutation RateComment($commentId: Int!, $positive: Boolean!) {\n        rateComment(commentId: $commentId, positive: $positive)\n    }\n": typeof types.RateCommentDocument,
    "\n    mutation UnrateComment($commentId: Int!) {\n        unrateComment(commentId: $commentId)\n    }\n": typeof types.UnrateCommentDocument,
    "\n    query ScienceArticleMetadata($doi: String!) {\n        scienceArticleMetadata(doi: $doi) {\n            title\n            authors\n            description\n            references {\n                doi\n            }\n        }\n    }\n": typeof types.ScienceArticleMetadataDocument,
    "\n    query Notifications($size: Int!) {\n        notifications(page: 0, size: $size) {\n            content {\n                id\n                read\n                dateCreated\n                author {\n                    name\n                }\n                article {\n                    id\n                    title\n                }\n            }\n        }\n    }\n": typeof types.NotificationsDocument,
    "\n    query UnreadNotificationCount {\n        unreadNotificationCount\n    }\n": typeof types.UnreadNotificationCountDocument,
    "\n    mutation MarkNotificationRead($id: ID!) {\n        markNotificationRead(id: $id)\n    }\n": typeof types.MarkNotificationReadDocument,
    "\n    mutation MarkAllNotificationsRead {\n        markAllNotificationsRead\n    }\n": typeof types.MarkAllNotificationsReadDocument,
    "\n    query CurrentUser {\n        getCurrentUser {\n            id\n            name\n            email\n            role\n        }\n    }\n": typeof types.CurrentUserDocument,
    "\n    mutation ChangeUsersName($name: String!) {\n        changeUsersName(name: $name) {\n            id\n            name\n        }\n    }\n": typeof types.ChangeUsersNameDocument,
    "\n    query RequestUsersEmailChange($email: String!) {\n        requestUsersEmailChange(email: $email)\n    }\n": typeof types.RequestUsersEmailChangeDocument,
    "\n    query RequestUsersPasswordChange {\n        requestUsersPasswordChange\n    }\n": typeof types.RequestUsersPasswordChangeDocument,
    "\n    mutation ChangeUsersEmail($actionId: String!) {\n        changeUsersEmail(actionId: $actionId) {\n            id\n        }\n    }\n": typeof types.ChangeUsersEmailDocument,
    "\n    mutation ChangeUsersPassword($password: String!, $actionId: String!) {\n        changeUsersPassword(password: $password, actionId: $actionId) {\n            id\n        }\n    }\n": typeof types.ChangeUsersPasswordDocument,
    "\n    query User($id: String!) {\n        getUserById(id: $id) {\n            id\n            name\n            role\n            dateCreated\n            followersCount\n            followingCount\n            isFollowing\n        }\n    }\n": typeof types.UserDocument,
    "\n    query SearchUsers($search: String!, $size: Int!) {\n        searchUsers(search: $search, page: 0, size: $size) {\n            content {\n                id\n                name\n                role\n            }\n        }\n    }\n": typeof types.SearchUsersDocument,
    "\n    query ActionDetails($actionId: String!) {\n        getActionDetails(actionId: $actionId) {\n            type\n        }\n    }\n": typeof types.ActionDetailsDocument,
    "\n    mutation FollowUser($userId: ID!) {\n        followUser(userId: $userId)\n    }\n": typeof types.FollowUserDocument,
    "\n    mutation UnfollowUser($userId: ID!) {\n        unfollowUser(userId: $userId)\n    }\n": typeof types.UnfollowUserDocument,
};
const documents: Documents = {
    "\n    query Articles(\n        $search: String\n        $complexity: String\n        $page: Int!\n        $size: Int!\n        $sortBy: String\n        $ascending: Boolean\n        $withCommentCount: Boolean!\n        $tag: String\n        $authorRole: Role\n    ) {\n        articles(\n            search: $search\n            complexity: $complexity\n            page: $page\n            size: $size\n            sortBy: $sortBy\n            ascending: $ascending\n            tag: $tag\n            authorRole: $authorRole\n        ) {\n            content {\n                ...ArticleSummary\n            }\n            totalPages\n            totalElements\n            page\n            size\n        }\n    }\n": types.ArticlesDocument,
    "\n    fragment ArticleSummary on Article {\n        id\n        title\n        content\n        datePosted\n        complexity\n        rating {\n            positive\n            negative\n        }\n        author {\n            id\n            name\n        }\n        comments(page: 0, size: 1) @include(if: $withCommentCount) {\n            totalElements\n        }\n    }\n": types.ArticleSummaryFragmentDoc,
    "\n    query FollowedTagsFeed($size: Int!, $withCommentCount: Boolean!) {\n        followedTagsFeed(page: 0, size: $size) {\n            content {\n                ...ArticleSummary\n            }\n        }\n        followedTags\n    }\n": types.FollowedTagsFeedDocument,
    "\n    query FollowedTags {\n        followedTags\n    }\n": types.FollowedTagsDocument,
    "\n    mutation FollowTag($tag: String!) {\n        followTag(tag: $tag)\n    }\n": types.FollowTagDocument,
    "\n    mutation UnfollowTag($tag: String!) {\n        unfollowTag(tag: $tag)\n    }\n": types.UnfollowTagDocument,
    "\n    mutation GenerateArticleTags($articleId: ID!) {\n        generateArticleTags(articleId: $articleId) {\n            id\n            tags\n        }\n    }\n": types.GenerateArticleTagsDocument,
    "\n    query Article(\n        $id: String!\n        $commentsPage: Int!\n        $commentsSize: Int!\n        $commentsSortBy: String!\n        $commentsAscending: Boolean!\n    ) {\n        article(id: $id) {\n            id\n            title\n            content\n            datePosted\n            complexity\n            rating {\n                positive\n                negative\n            }\n            myVote\n            tags\n            comments(page: $commentsPage, size: $commentsSize, sortBy: $commentsSortBy, ascending: $commentsAscending) {\n                content {\n                    id\n                    content\n                    datePosted\n                    editedAt\n                    user {\n                        id\n                        name\n                    }\n                    rating {\n                        positive\n                        negative\n                    }\n                    myVote\n                    parentComment {\n                        id\n                    }\n                }\n                totalElements\n            }\n            references {\n                doi\n                title\n                authors\n                description\n                url\n            }\n            author {\n                id\n                name\n            }\n        }\n    }\n": types.ArticleDocument,
    "\n    query EditableArticle($id: String!) {\n        article(id: $id) {\n            id\n            title\n            content\n            complexity\n            author {\n                id\n            }\n            references {\n                doi\n            }\n        }\n    }\n": types.EditableArticleDocument,
    "\n    mutation AddArticle($title: String!, $content: String!, $complexity: String!, $references: [String!]) {\n        addArticle(title: $title, content: $content, complexity: $complexity, references: $references) {\n            id\n            title\n        }\n    }\n": types.AddArticleDocument,
    "\n    mutation EditArticle($articleId: ID!, $title: String, $content: String, $complexity: String, $references: [String!]) {\n        editArticle(articleId: $articleId, title: $title, content: $content, complexity: $complexity, references: $references) {\n            id\n        }\n    }\n": types.EditArticleDocument,
    "\n    mutation RateArticle($articleId: ID!, $positive: Boolean!) {\n        rateArticle(articleId: $articleId, positive: $positive)\n    }\n": types.RateArticleDocument,
    "\n    mutation UnrateArticle($articleId: ID!) {\n        unrateArticle(articleId: $articleId)\n    }\n": types.UnrateArticleDocument,
    "\n    mutation LinkAsset($id: String!, $name: String!, $articleId: String!) {\n        uploadAssetMetadata(id: $id, name: $name, articleId: $articleId)\n    }\n": types.LinkAssetDocument,
    "\n    mutation DeleteArticle($articleId: ID!) {\n        deleteArticle(articleId: $articleId)\n    }\n": types.DeleteArticleDocument,
    "\n    query ChatSessions {\n        chatSessions {\n            sessionId\n            corespondentName\n        }\n    }\n": types.ChatSessionsDocument,
    "\n    query ChatHistory($sessionId: String!) {\n        chatHistory(sessionId: $sessionId) {\n            senderId\n            content\n            dateSent\n        }\n    }\n": types.ChatHistoryDocument,
    "\n    query ChatSessionWith($userId: ID!) {\n        chatSessionWith(userId: $userId) {\n            sessionId\n            corespondentName\n        }\n    }\n": types.ChatSessionWithDocument,
    "\n    query ChatPartner($id: String!) {\n        getUserById(id: $id) {\n            name\n        }\n    }\n": types.ChatPartnerDocument,
    "\n    mutation AddComment($articleId: ID!, $content: String!, $parentCommentId: Int) {\n        addComment(articleId: $articleId, content: $content, parentCommentId: $parentCommentId) {\n            id\n            content\n            datePosted\n            editedAt\n            user {\n                id\n                name\n            }\n            rating {\n                positive\n                negative\n            }\n            myVote\n            parentComment {\n                id\n            }\n        }\n    }\n": types.AddCommentDocument,
    "\n    mutation EditComment($commentId: Int!, $newContent: String!) {\n        editComment(commentId: $commentId, newContent: $newContent) {\n            id\n            content\n            editedAt\n        }\n    }\n": types.EditCommentDocument,
    "\n    mutation DeleteComment($commentId: Int!) {\n        deleteComment(commentId: $commentId)\n    }\n": types.DeleteCommentDocument,
    "\n    mutation RateComment($commentId: Int!, $positive: Boolean!) {\n        rateComment(commentId: $commentId, positive: $positive)\n    }\n": types.RateCommentDocument,
    "\n    mutation UnrateComment($commentId: Int!) {\n        unrateComment(commentId: $commentId)\n    }\n": types.UnrateCommentDocument,
    "\n    query ScienceArticleMetadata($doi: String!) {\n        scienceArticleMetadata(doi: $doi) {\n            title\n            authors\n            description\n            references {\n                doi\n            }\n        }\n    }\n": types.ScienceArticleMetadataDocument,
    "\n    query Notifications($size: Int!) {\n        notifications(page: 0, size: $size) {\n            content {\n                id\n                read\n                dateCreated\n                author {\n                    name\n                }\n                article {\n                    id\n                    title\n                }\n            }\n        }\n    }\n": types.NotificationsDocument,
    "\n    query UnreadNotificationCount {\n        unreadNotificationCount\n    }\n": types.UnreadNotificationCountDocument,
    "\n    mutation MarkNotificationRead($id: ID!) {\n        markNotificationRead(id: $id)\n    }\n": types.MarkNotificationReadDocument,
    "\n    mutation MarkAllNotificationsRead {\n        markAllNotificationsRead\n    }\n": types.MarkAllNotificationsReadDocument,
    "\n    query CurrentUser {\n        getCurrentUser {\n            id\n            name\n            email\n            role\n        }\n    }\n": types.CurrentUserDocument,
    "\n    mutation ChangeUsersName($name: String!) {\n        changeUsersName(name: $name) {\n            id\n            name\n        }\n    }\n": types.ChangeUsersNameDocument,
    "\n    query RequestUsersEmailChange($email: String!) {\n        requestUsersEmailChange(email: $email)\n    }\n": types.RequestUsersEmailChangeDocument,
    "\n    query RequestUsersPasswordChange {\n        requestUsersPasswordChange\n    }\n": types.RequestUsersPasswordChangeDocument,
    "\n    mutation ChangeUsersEmail($actionId: String!) {\n        changeUsersEmail(actionId: $actionId) {\n            id\n        }\n    }\n": types.ChangeUsersEmailDocument,
    "\n    mutation ChangeUsersPassword($password: String!, $actionId: String!) {\n        changeUsersPassword(password: $password, actionId: $actionId) {\n            id\n        }\n    }\n": types.ChangeUsersPasswordDocument,
    "\n    query User($id: String!) {\n        getUserById(id: $id) {\n            id\n            name\n            role\n            dateCreated\n            followersCount\n            followingCount\n            isFollowing\n        }\n    }\n": types.UserDocument,
    "\n    query SearchUsers($search: String!, $size: Int!) {\n        searchUsers(search: $search, page: 0, size: $size) {\n            content {\n                id\n                name\n                role\n            }\n        }\n    }\n": types.SearchUsersDocument,
    "\n    query ActionDetails($actionId: String!) {\n        getActionDetails(actionId: $actionId) {\n            type\n        }\n    }\n": types.ActionDetailsDocument,
    "\n    mutation FollowUser($userId: ID!) {\n        followUser(userId: $userId)\n    }\n": types.FollowUserDocument,
    "\n    mutation UnfollowUser($userId: ID!) {\n        unfollowUser(userId: $userId)\n    }\n": types.UnfollowUserDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Articles(\n        $search: String\n        $complexity: String\n        $page: Int!\n        $size: Int!\n        $sortBy: String\n        $ascending: Boolean\n        $withCommentCount: Boolean!\n        $tag: String\n        $authorRole: Role\n    ) {\n        articles(\n            search: $search\n            complexity: $complexity\n            page: $page\n            size: $size\n            sortBy: $sortBy\n            ascending: $ascending\n            tag: $tag\n            authorRole: $authorRole\n        ) {\n            content {\n                ...ArticleSummary\n            }\n            totalPages\n            totalElements\n            page\n            size\n        }\n    }\n"): (typeof documents)["\n    query Articles(\n        $search: String\n        $complexity: String\n        $page: Int!\n        $size: Int!\n        $sortBy: String\n        $ascending: Boolean\n        $withCommentCount: Boolean!\n        $tag: String\n        $authorRole: Role\n    ) {\n        articles(\n            search: $search\n            complexity: $complexity\n            page: $page\n            size: $size\n            sortBy: $sortBy\n            ascending: $ascending\n            tag: $tag\n            authorRole: $authorRole\n        ) {\n            content {\n                ...ArticleSummary\n            }\n            totalPages\n            totalElements\n            page\n            size\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment ArticleSummary on Article {\n        id\n        title\n        content\n        datePosted\n        complexity\n        rating {\n            positive\n            negative\n        }\n        author {\n            id\n            name\n        }\n        comments(page: 0, size: 1) @include(if: $withCommentCount) {\n            totalElements\n        }\n    }\n"): (typeof documents)["\n    fragment ArticleSummary on Article {\n        id\n        title\n        content\n        datePosted\n        complexity\n        rating {\n            positive\n            negative\n        }\n        author {\n            id\n            name\n        }\n        comments(page: 0, size: 1) @include(if: $withCommentCount) {\n            totalElements\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query FollowedTagsFeed($size: Int!, $withCommentCount: Boolean!) {\n        followedTagsFeed(page: 0, size: $size) {\n            content {\n                ...ArticleSummary\n            }\n        }\n        followedTags\n    }\n"): (typeof documents)["\n    query FollowedTagsFeed($size: Int!, $withCommentCount: Boolean!) {\n        followedTagsFeed(page: 0, size: $size) {\n            content {\n                ...ArticleSummary\n            }\n        }\n        followedTags\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query FollowedTags {\n        followedTags\n    }\n"): (typeof documents)["\n    query FollowedTags {\n        followedTags\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation FollowTag($tag: String!) {\n        followTag(tag: $tag)\n    }\n"): (typeof documents)["\n    mutation FollowTag($tag: String!) {\n        followTag(tag: $tag)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation UnfollowTag($tag: String!) {\n        unfollowTag(tag: $tag)\n    }\n"): (typeof documents)["\n    mutation UnfollowTag($tag: String!) {\n        unfollowTag(tag: $tag)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation GenerateArticleTags($articleId: ID!) {\n        generateArticleTags(articleId: $articleId) {\n            id\n            tags\n        }\n    }\n"): (typeof documents)["\n    mutation GenerateArticleTags($articleId: ID!) {\n        generateArticleTags(articleId: $articleId) {\n            id\n            tags\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Article(\n        $id: String!\n        $commentsPage: Int!\n        $commentsSize: Int!\n        $commentsSortBy: String!\n        $commentsAscending: Boolean!\n    ) {\n        article(id: $id) {\n            id\n            title\n            content\n            datePosted\n            complexity\n            rating {\n                positive\n                negative\n            }\n            myVote\n            tags\n            comments(page: $commentsPage, size: $commentsSize, sortBy: $commentsSortBy, ascending: $commentsAscending) {\n                content {\n                    id\n                    content\n                    datePosted\n                    editedAt\n                    user {\n                        id\n                        name\n                    }\n                    rating {\n                        positive\n                        negative\n                    }\n                    myVote\n                    parentComment {\n                        id\n                    }\n                }\n                totalElements\n            }\n            references {\n                doi\n                title\n                authors\n                description\n                url\n            }\n            author {\n                id\n                name\n            }\n        }\n    }\n"): (typeof documents)["\n    query Article(\n        $id: String!\n        $commentsPage: Int!\n        $commentsSize: Int!\n        $commentsSortBy: String!\n        $commentsAscending: Boolean!\n    ) {\n        article(id: $id) {\n            id\n            title\n            content\n            datePosted\n            complexity\n            rating {\n                positive\n                negative\n            }\n            myVote\n            tags\n            comments(page: $commentsPage, size: $commentsSize, sortBy: $commentsSortBy, ascending: $commentsAscending) {\n                content {\n                    id\n                    content\n                    datePosted\n                    editedAt\n                    user {\n                        id\n                        name\n                    }\n                    rating {\n                        positive\n                        negative\n                    }\n                    myVote\n                    parentComment {\n                        id\n                    }\n                }\n                totalElements\n            }\n            references {\n                doi\n                title\n                authors\n                description\n                url\n            }\n            author {\n                id\n                name\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query EditableArticle($id: String!) {\n        article(id: $id) {\n            id\n            title\n            content\n            complexity\n            author {\n                id\n            }\n            references {\n                doi\n            }\n        }\n    }\n"): (typeof documents)["\n    query EditableArticle($id: String!) {\n        article(id: $id) {\n            id\n            title\n            content\n            complexity\n            author {\n                id\n            }\n            references {\n                doi\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AddArticle($title: String!, $content: String!, $complexity: String!, $references: [String!]) {\n        addArticle(title: $title, content: $content, complexity: $complexity, references: $references) {\n            id\n            title\n        }\n    }\n"): (typeof documents)["\n    mutation AddArticle($title: String!, $content: String!, $complexity: String!, $references: [String!]) {\n        addArticle(title: $title, content: $content, complexity: $complexity, references: $references) {\n            id\n            title\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation EditArticle($articleId: ID!, $title: String, $content: String, $complexity: String, $references: [String!]) {\n        editArticle(articleId: $articleId, title: $title, content: $content, complexity: $complexity, references: $references) {\n            id\n        }\n    }\n"): (typeof documents)["\n    mutation EditArticle($articleId: ID!, $title: String, $content: String, $complexity: String, $references: [String!]) {\n        editArticle(articleId: $articleId, title: $title, content: $content, complexity: $complexity, references: $references) {\n            id\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation RateArticle($articleId: ID!, $positive: Boolean!) {\n        rateArticle(articleId: $articleId, positive: $positive)\n    }\n"): (typeof documents)["\n    mutation RateArticle($articleId: ID!, $positive: Boolean!) {\n        rateArticle(articleId: $articleId, positive: $positive)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation UnrateArticle($articleId: ID!) {\n        unrateArticle(articleId: $articleId)\n    }\n"): (typeof documents)["\n    mutation UnrateArticle($articleId: ID!) {\n        unrateArticle(articleId: $articleId)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation LinkAsset($id: String!, $name: String!, $articleId: String!) {\n        uploadAssetMetadata(id: $id, name: $name, articleId: $articleId)\n    }\n"): (typeof documents)["\n    mutation LinkAsset($id: String!, $name: String!, $articleId: String!) {\n        uploadAssetMetadata(id: $id, name: $name, articleId: $articleId)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation DeleteArticle($articleId: ID!) {\n        deleteArticle(articleId: $articleId)\n    }\n"): (typeof documents)["\n    mutation DeleteArticle($articleId: ID!) {\n        deleteArticle(articleId: $articleId)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query ChatSessions {\n        chatSessions {\n            sessionId\n            corespondentName\n        }\n    }\n"): (typeof documents)["\n    query ChatSessions {\n        chatSessions {\n            sessionId\n            corespondentName\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query ChatHistory($sessionId: String!) {\n        chatHistory(sessionId: $sessionId) {\n            senderId\n            content\n            dateSent\n        }\n    }\n"): (typeof documents)["\n    query ChatHistory($sessionId: String!) {\n        chatHistory(sessionId: $sessionId) {\n            senderId\n            content\n            dateSent\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query ChatSessionWith($userId: ID!) {\n        chatSessionWith(userId: $userId) {\n            sessionId\n            corespondentName\n        }\n    }\n"): (typeof documents)["\n    query ChatSessionWith($userId: ID!) {\n        chatSessionWith(userId: $userId) {\n            sessionId\n            corespondentName\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query ChatPartner($id: String!) {\n        getUserById(id: $id) {\n            name\n        }\n    }\n"): (typeof documents)["\n    query ChatPartner($id: String!) {\n        getUserById(id: $id) {\n            name\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AddComment($articleId: ID!, $content: String!, $parentCommentId: Int) {\n        addComment(articleId: $articleId, content: $content, parentCommentId: $parentCommentId) {\n            id\n            content\n            datePosted\n            editedAt\n            user {\n                id\n                name\n            }\n            rating {\n                positive\n                negative\n            }\n            myVote\n            parentComment {\n                id\n            }\n        }\n    }\n"): (typeof documents)["\n    mutation AddComment($articleId: ID!, $content: String!, $parentCommentId: Int) {\n        addComment(articleId: $articleId, content: $content, parentCommentId: $parentCommentId) {\n            id\n            content\n            datePosted\n            editedAt\n            user {\n                id\n                name\n            }\n            rating {\n                positive\n                negative\n            }\n            myVote\n            parentComment {\n                id\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation EditComment($commentId: Int!, $newContent: String!) {\n        editComment(commentId: $commentId, newContent: $newContent) {\n            id\n            content\n            editedAt\n        }\n    }\n"): (typeof documents)["\n    mutation EditComment($commentId: Int!, $newContent: String!) {\n        editComment(commentId: $commentId, newContent: $newContent) {\n            id\n            content\n            editedAt\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation DeleteComment($commentId: Int!) {\n        deleteComment(commentId: $commentId)\n    }\n"): (typeof documents)["\n    mutation DeleteComment($commentId: Int!) {\n        deleteComment(commentId: $commentId)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation RateComment($commentId: Int!, $positive: Boolean!) {\n        rateComment(commentId: $commentId, positive: $positive)\n    }\n"): (typeof documents)["\n    mutation RateComment($commentId: Int!, $positive: Boolean!) {\n        rateComment(commentId: $commentId, positive: $positive)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation UnrateComment($commentId: Int!) {\n        unrateComment(commentId: $commentId)\n    }\n"): (typeof documents)["\n    mutation UnrateComment($commentId: Int!) {\n        unrateComment(commentId: $commentId)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query ScienceArticleMetadata($doi: String!) {\n        scienceArticleMetadata(doi: $doi) {\n            title\n            authors\n            description\n            references {\n                doi\n            }\n        }\n    }\n"): (typeof documents)["\n    query ScienceArticleMetadata($doi: String!) {\n        scienceArticleMetadata(doi: $doi) {\n            title\n            authors\n            description\n            references {\n                doi\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Notifications($size: Int!) {\n        notifications(page: 0, size: $size) {\n            content {\n                id\n                read\n                dateCreated\n                author {\n                    name\n                }\n                article {\n                    id\n                    title\n                }\n            }\n        }\n    }\n"): (typeof documents)["\n    query Notifications($size: Int!) {\n        notifications(page: 0, size: $size) {\n            content {\n                id\n                read\n                dateCreated\n                author {\n                    name\n                }\n                article {\n                    id\n                    title\n                }\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query UnreadNotificationCount {\n        unreadNotificationCount\n    }\n"): (typeof documents)["\n    query UnreadNotificationCount {\n        unreadNotificationCount\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation MarkNotificationRead($id: ID!) {\n        markNotificationRead(id: $id)\n    }\n"): (typeof documents)["\n    mutation MarkNotificationRead($id: ID!) {\n        markNotificationRead(id: $id)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation MarkAllNotificationsRead {\n        markAllNotificationsRead\n    }\n"): (typeof documents)["\n    mutation MarkAllNotificationsRead {\n        markAllNotificationsRead\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query CurrentUser {\n        getCurrentUser {\n            id\n            name\n            email\n            role\n        }\n    }\n"): (typeof documents)["\n    query CurrentUser {\n        getCurrentUser {\n            id\n            name\n            email\n            role\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation ChangeUsersName($name: String!) {\n        changeUsersName(name: $name) {\n            id\n            name\n        }\n    }\n"): (typeof documents)["\n    mutation ChangeUsersName($name: String!) {\n        changeUsersName(name: $name) {\n            id\n            name\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query RequestUsersEmailChange($email: String!) {\n        requestUsersEmailChange(email: $email)\n    }\n"): (typeof documents)["\n    query RequestUsersEmailChange($email: String!) {\n        requestUsersEmailChange(email: $email)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query RequestUsersPasswordChange {\n        requestUsersPasswordChange\n    }\n"): (typeof documents)["\n    query RequestUsersPasswordChange {\n        requestUsersPasswordChange\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation ChangeUsersEmail($actionId: String!) {\n        changeUsersEmail(actionId: $actionId) {\n            id\n        }\n    }\n"): (typeof documents)["\n    mutation ChangeUsersEmail($actionId: String!) {\n        changeUsersEmail(actionId: $actionId) {\n            id\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation ChangeUsersPassword($password: String!, $actionId: String!) {\n        changeUsersPassword(password: $password, actionId: $actionId) {\n            id\n        }\n    }\n"): (typeof documents)["\n    mutation ChangeUsersPassword($password: String!, $actionId: String!) {\n        changeUsersPassword(password: $password, actionId: $actionId) {\n            id\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query User($id: String!) {\n        getUserById(id: $id) {\n            id\n            name\n            role\n            dateCreated\n            followersCount\n            followingCount\n            isFollowing\n        }\n    }\n"): (typeof documents)["\n    query User($id: String!) {\n        getUserById(id: $id) {\n            id\n            name\n            role\n            dateCreated\n            followersCount\n            followingCount\n            isFollowing\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query SearchUsers($search: String!, $size: Int!) {\n        searchUsers(search: $search, page: 0, size: $size) {\n            content {\n                id\n                name\n                role\n            }\n        }\n    }\n"): (typeof documents)["\n    query SearchUsers($search: String!, $size: Int!) {\n        searchUsers(search: $search, page: 0, size: $size) {\n            content {\n                id\n                name\n                role\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query ActionDetails($actionId: String!) {\n        getActionDetails(actionId: $actionId) {\n            type\n        }\n    }\n"): (typeof documents)["\n    query ActionDetails($actionId: String!) {\n        getActionDetails(actionId: $actionId) {\n            type\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation FollowUser($userId: ID!) {\n        followUser(userId: $userId)\n    }\n"): (typeof documents)["\n    mutation FollowUser($userId: ID!) {\n        followUser(userId: $userId)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation UnfollowUser($userId: ID!) {\n        unfollowUser(userId: $userId)\n    }\n"): (typeof documents)["\n    mutation UnfollowUser($userId: ID!) {\n        unfollowUser(userId: $userId)\n    }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;