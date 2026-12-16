import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithIntl } from "@/test/renderWithIntl";

import FollowButton from "./followButton";

const refresh = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

describe("FollowButton", () => {
    it("follows and refreshes the page on success", async () => {
        const action = vi.fn().mockResolvedValue({ ok: true, data: null });
        renderWithIntl(<FollowButton following={false} action={action} />);

        fireEvent.click(screen.getByRole("button", { name: "Obserwuj" }));

        await waitFor(() => expect(refresh).toHaveBeenCalled());
        expect(action).toHaveBeenCalledWith(true);
    });

    it("unfollows and shows the error when it fails", async () => {
        const action = vi.fn().mockResolvedValue({ ok: false, error: "followFailed" });
        renderWithIntl(<FollowButton following action={action} />);

        fireEvent.click(screen.getByRole("button", { name: "Przestań obserwować" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Nie udało się zmienić obserwowania");
        expect(action).toHaveBeenCalledWith(false);
        expect(refresh).not.toHaveBeenCalled();
    });
});
