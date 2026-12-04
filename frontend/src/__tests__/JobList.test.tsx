import { render, screen, fireEvent } from "@testing-library/react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import JobList from "../components/JobList";
import * as jobsApi from "../api/jobsApi";
import { ApiError } from "../errors/ApiError";

vi.mock("../api/jobsApi");

const mockFetchJobs = vi.mocked(jobsApi.fetchJobs);

describe("JobList", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("shows 'No jobs found.' when the API returns empty data", async () => {
        mockFetchJobs.mockResolvedValue({ data: [], next_cursor: null });

        render(<JobList />);

        expect(await screen.findByText("No jobs found.")).toBeInTheDocument();
    });

    it("renders jobs and disables 'Load More' when next_cursor is null", async () => {
        mockFetchJobs.mockResolvedValue({
            data: [
                { id: "1", title: "Frontend Dev", company: "Acme", status: "APPLIED", salary_max: 50000, idempotency_key: 'uuid-structure-1', created_at: '2026-11-30 13:00:00' },
                { id: "2", title: "Backend Dev", company: "Beta", status: "DRAFT", salary_max: 60000, idempotency_key: 'uuid-structure-2', created_at: '2026-11-30 13:00:00' },
            ],
            next_cursor: null,
        });

        render(<JobList />);

        expect(await screen.findByText("Frontend Dev")).toBeInTheDocument();
        expect(screen.getByText("Backend Dev")).toBeInTheDocument();
        expect(screen.getByText("Acme")).toBeInTheDocument();

        const btn = screen.getByRole("button", { name: "Load More" });
        expect(btn).toBeDisabled();
    });

    it("sends the status param and omits cursor after changing the filter", async () => {
        mockFetchJobs
            .mockResolvedValueOnce({
                data: [{ id: "1", title: "Job A", company: "Co", status: "DRAFT", salary_max: 30000, idempotency_key: 'uuid-structure-1', created_at: '2026-11-30 13:00:00' }],
                next_cursor: "cursor123",
            })
            .mockResolvedValueOnce({
                data: [{ id: "2", title: "Job B", company: "Co2", status: "APPLIED", salary_max: 40000, idempotency_key: 'uuid-structure-2', created_at: '2026-11-30 13:00:00' }],
                next_cursor: null,
            });

        render(<JobList />);
        await screen.findByText("Job A");

        fireEvent.change(screen.getByRole("combobox"), { target: { value: "APPLIED" } });

        const secondCall = mockFetchJobs.mock.calls[1][0];
        expect(secondCall).toMatchObject({ status: "APPLIED" });
        expect(secondCall).not.toHaveProperty("cursor");
    });

    it("paginates with cursor and resets it when the filter changes", async () => {
        mockFetchJobs
            .mockResolvedValueOnce({
                data: [{ id: "1", title: "Job A", company: "Co", status: "DRAFT", salary_max: 30000, idempotency_key: 'uuid-structure-1', created_at: '2026-11-30 13:00:00' }],
                next_cursor: "cursor123",
            })
            .mockResolvedValueOnce({
                data: [{ id: "2", title: "Job B", company: "Co2", status: "DRAFT", salary_max: 40000, idempotency_key: 'uuid-structure-2', created_at: '2026-11-30 13:00:00' }],
                next_cursor: null,
            })
            .mockResolvedValueOnce({
                data: [{ id: "3", title: "Job C", company: "Co3", status: "APPLIED", salary_max: 50000, idempotency_key: 'uuid-structure-3', created_at: '2026-11-30 13:00:00' }],
                next_cursor: null,
            });

        render(<JobList />);
        await screen.findByText("Job A");

        fireEvent.click(screen.getByRole("button", { name: "Load More" }));
        await screen.findByText("Job B");

        const secondCall = mockFetchJobs.mock.calls[1][0];
        expect(secondCall).toMatchObject({ limit: 10, cursor: "cursor123" });
        expect(secondCall).not.toHaveProperty("status");

        fireEvent.change(screen.getByRole("combobox"), { target: { value: "APPLIED" } });
        await screen.findByText("Job C");

        const thirdCall = mockFetchJobs.mock.calls[2][0];
        expect(thirdCall).toMatchObject({ limit: 10, status: "APPLIED" });
        expect(thirdCall).not.toHaveProperty("cursor");
    });

    it("shows an alert with the error message when fetchJobs rejects", async () => {
        mockFetchJobs.mockRejectedValue(
            new ApiError({ code: 500, message: "Internal server error" })
        );

        render(<JobList />);

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("Internal server error");
    });

    it("accumulates records across pages with cursor and resets it when the filter changes", async () => {
        mockFetchJobs
            .mockResolvedValueOnce({
                data: [{ id: "1", title: "Job A", company: "Co", status: "DRAFT", salary_max: 30000, idempotency_key: 'uuid-structure-1', created_at: '2026-11-30 13:00:00' }],
                next_cursor: "cursor123",
            })
            .mockResolvedValueOnce({
                data: [{ id: "2", title: "Job B", company: "Co2", status: "DRAFT", salary_max: 40000, idempotency_key: 'uuid-structure-2', created_at: '2026-11-30 13:00:00' }],
                next_cursor: "cursor1234",
            })
            .mockResolvedValueOnce({
                data: [{ id: "3", title: "Job C", company: "Co3", status: "DRAFT", salary_max: 50000, idempotency_key: 'uuid-structure-3', created_at: '2026-11-30 13:00:00' }],
                next_cursor: null,
            })
            .mockResolvedValueOnce({
                data: [{ id: "4", title: "Job D", company: "Co3", status: "APPLIED", salary_max: 50000, idempotency_key: 'uuid-structure-4', created_at: '2026-11-30 13:00:00' }],
                next_cursor: null,
            });

        render(<JobList />);
        await screen.findByText("Job A");
        expect(screen.queryByText("Job B")).not.toBeInTheDocument();
        expect(screen.queryByText("Job C")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Load More" }));
        await screen.findByText("Job A");
        await screen.findByText("Job B");
        expect(screen.queryByText("Job C")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Load More" }));
        await screen.findByText("Job A");
        await screen.findByText("Job B");
        await screen.findByText("Job C");

        const secondCall = mockFetchJobs.mock.calls[1][0];
        expect(secondCall).toMatchObject({ limit: 10, cursor: "cursor123" });
        expect(secondCall).not.toHaveProperty("status");

        fireEvent.change(screen.getByRole("combobox"), { target: { value: "APPLIED" } });
        await screen.findByText("Job D");
        expect(screen.queryByText("Job A")).not.toBeInTheDocument();
        expect(screen.queryByText("Job B")).not.toBeInTheDocument();
        expect(screen.queryByText("Job C")).not.toBeInTheDocument();

        const thirdCall = mockFetchJobs.mock.calls[3][0];
        expect(thirdCall).toMatchObject({ limit: 10, status: "APPLIED" });
        expect(thirdCall).not.toHaveProperty("cursor");
    });
});
