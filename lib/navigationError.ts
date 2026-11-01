import { unstable_rethrow } from "next/navigation";

// Next rejects a redirecting Server Action's promise after it has already navigated: don't show an error, and don't rethrow (it would push the URL again).
export const isNavigationError = (error: unknown): boolean => {
    try {
        unstable_rethrow(error);
        return false;
    } catch {
        return true;
    }
};
