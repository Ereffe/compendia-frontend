import { graphql } from "./generated";

import type { ArticleQuery, ArticlesQuery, EditableArticleQuery } from "./generated/graphql";
import type { ArticleSearchItem } from "@/types/articles";

export type GraphqlArticleSummary = ArticlesQuery["articles"]["content"][number];

export type GraphqlArticle = ArticleQuery["article"];

export type GraphqlEditableArticle = EditableArticleQuery["article"];

export const COMMENTS_PAGE_SIZE = 20;

export const ARTICLES_QUERY = graphql(`
    query Articles(
        $search: String
        $complexity: String
        $page: Int!
        $size: Int!
        $sortBy: String
        $ascending: Boolean
        $withCommentCount: Boolean!
        $tag: String
        $authorRole: Role
    ) {
        articles(
            search: $search
            complexity: $complexity
            page: $page
            size: $size
            sortBy: $sortBy
            ascending: $ascending
            tag: $tag
            authorRole: $authorRole
        ) {
            content {
                ...ArticleSummary
            }
            totalPages
            totalElements
            page
            size
        }
    }
`);

export const ARTICLE_SUMMARY_FRAGMENT = graphql(`
    fragment ArticleSummary on Article {
        id
        title
        content
        datePosted
        complexity
        rating {
            positive
            negative
        }
        author {
            id
            name
        }
        comments(page: 0, size: 1) @include(if: $withCommentCount) {
            totalElements
        }
    }
`);

export const FOLLOWED_TAGS_FEED_QUERY = graphql(`
    query FollowedTagsFeed($size: Int!, $withCommentCount: Boolean!) {
        followedTagsFeed(page: 0, size: $size) {
            content {
                ...ArticleSummary
            }
        }
        followedTags
    }
`);

export const FOLLOWED_TAGS_QUERY = graphql(`
    query FollowedTags {
        followedTags
    }
`);

export const FOLLOW_TAG_MUTATION = graphql(`
    mutation FollowTag($tag: String!) {
        followTag(tag: $tag)
    }
`);

export const UNFOLLOW_TAG_MUTATION = graphql(`
    mutation UnfollowTag($tag: String!) {
        unfollowTag(tag: $tag)
    }
`);

export const GENERATE_ARTICLE_TAGS_MUTATION = graphql(`
    mutation GenerateArticleTags($articleId: ID!) {
        generateArticleTags(articleId: $articleId) {
            id
            tags
        }
    }
`);

export const ARTICLE_QUERY = graphql(`
    query Article(
        $id: String!
        $commentsPage: Int!
        $commentsSize: Int!
        $commentsSortBy: String!
        $commentsAscending: Boolean!
    ) {
        article(id: $id) {
            id
            title
            content
            datePosted
            complexity
            rating {
                positive
                negative
            }
            myVote
            tags
            comments(page: $commentsPage, size: $commentsSize, sortBy: $commentsSortBy, ascending: $commentsAscending) {
                content {
                    id
                    content
                    datePosted
                    editedAt
                    user {
                        id
                        name
                    }
                    rating {
                        positive
                        negative
                    }
                    myVote
                    parentComment {
                        id
                    }
                }
                totalElements
            }
            references {
                doi
                title
                authors
                description
                url
            }
            author {
                id
                name
            }
        }
    }
`);

export const EDITABLE_ARTICLE_QUERY = graphql(`
    query EditableArticle($id: String!) {
        article(id: $id) {
            id
            title
            content
            complexity
            author {
                id
            }
            references {
                doi
            }
        }
    }
`);

export const ADD_ARTICLE_MUTATION = graphql(`
    mutation AddArticle($title: String!, $content: String!, $complexity: String!, $references: [String!]) {
        addArticle(title: $title, content: $content, complexity: $complexity, references: $references) {
            id
            title
        }
    }
`);

// Null arguments leave the field unchanged; an empty references list clears them.
export const EDIT_ARTICLE_MUTATION = graphql(`
    mutation EditArticle($articleId: ID!, $title: String, $content: String, $complexity: String, $references: [String!]) {
        editArticle(articleId: $articleId, title: $title, content: $content, complexity: $complexity, references: $references) {
            id
        }
    }
`);

export const RATE_ARTICLE_MUTATION = graphql(`
    mutation RateArticle($articleId: ID!, $positive: Boolean!) {
        rateArticle(articleId: $articleId, positive: $positive)
    }
`);

export const UNRATE_ARTICLE_MUTATION = graphql(`
    mutation UnrateArticle($articleId: ID!) {
        unrateArticle(articleId: $articleId)
    }
`);

export const LINK_ASSET_MUTATION = graphql(`
    mutation LinkAsset($id: String!, $name: String!, $articleId: String!) {
        uploadAssetMetadata(id: $id, name: $name, articleId: $articleId)
    }
`);

export const DELETE_ARTICLE_MUTATION = graphql(`
    mutation DeleteArticle($articleId: ID!) {
        deleteArticle(articleId: $articleId)
    }
`);

export const articleDateFormat = { month: "short", day: "numeric", year: "numeric" } as const;

export const mapArticleToSearchItem = (article: GraphqlArticleSummary): ArticleSearchItem => ({
    id: article.id,
    title: article.title,
    datePosted: article.datePosted,
    author: article.author?.name ?? null,
    authorId: article.author?.id ?? null,
    content: article.content,
    complexity: article.complexity,
    rating: article.rating,
    commentCount: article.comments?.totalElements ?? null,
});
