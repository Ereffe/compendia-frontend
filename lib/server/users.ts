import "server-only";

import { unstable_rethrow } from "next/navigation";

import { isNotFoundError } from "@/lib/graphqlErrors";
import { authedQuery } from "@/lib/server/session";
import { USER_QUERY } from "@/services/graphql/users";

export async function fetchUserById(id: string, accessToken: string) {
    try {
        return (await authedQuery(accessToken, USER_QUERY, { id })).getUserById;
    } catch (error) {
        unstable_rethrow(error);
        if (isNotFoundError(error)) {
            return null;
        }
        throw error;
    }
}
