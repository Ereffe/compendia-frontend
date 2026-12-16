import { graphql } from "./generated";

export const SCIENCE_ARTICLE_METADATA_QUERY = graphql(`
    query ScienceArticleMetadata($doi: String!) {
        scienceArticleMetadata(doi: $doi) {
            title
            authors
            description
            references {
                doi
            }
        }
    }
`);
