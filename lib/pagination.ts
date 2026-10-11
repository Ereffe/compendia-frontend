export function parsePageParam(pageParam: string): number | null {
    if (!/^\d+$/.test(pageParam)) return null;
    const page = Number.parseInt(pageParam, 10);
    return page >= 1 ? page - 1 : null;
}

const MAX_VISIBLE_PAGES = 5;

export function pageWindow(currentPage: number, totalPages: number): { start: number; end: number } {
    let start = Math.max(0, currentPage - Math.floor(MAX_VISIBLE_PAGES / 2));
    const end = Math.min(totalPages - 1, start + MAX_VISIBLE_PAGES - 1);
    if (end - start < MAX_VISIBLE_PAGES - 1) {
        start = Math.max(0, end - MAX_VISIBLE_PAGES + 1);
    }
    return { start, end };
}
