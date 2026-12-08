import { vi } from "vitest";
import { createJob, fetchJobs } from "../api/jobsApi";
import { ApiError } from "../errors/ApiError";
import type { CreateJobOptions, CreateJobPayload, Job } from "../types/job";

const responseBody = {
    "data": [
        {
            "id": "6330a6d1-26b1-4744-84df-3f118a632740",
            "title": "Test Title 6b070d612e537",
            "company": "JobTracker Company",
            "status": "DRAFT",
            "salary_max": null,
            "created_at": "2026-11-25T16:31:29+00:00",
            "idempotency_key": "f336d1cb-cf3b-42c1-9ddc-cbdaa043c217"
        },
        {
            "id": "319375ed-e0aa-4f00-a22e-901e5a67ccff",
            "title": "Test Title 6b070d61353df",
            "company": "JobTracker Company",
            "status": "DRAFT",
            "salary_max": 5000,
            "created_at": "2026-11-25T16:31:29+00:00",
            "idempotency_key": "7aee639f-605f-47ed-bae9-d8ff528ae1d4"
        }
    ],
    "next_cursor": "eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9"
};

function mockFetch(status: number, body: object = {}) {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
        status,
        ok: status >= 200 && status < 300,
        json: () => Promise.resolve(body),
    }));
}

describe('jobsApi', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('should call jobs endpoint correctly without params', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs();

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs');
        expect(result).toEqual(responseBody);
    });

    it('should call jobs endpoint with valid params', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs({ limit: 2, status: 'APPLIED', cursor: 'eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9' });

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs?status=APPLIED&limit=2&cursor=eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9');
        expect(result).toEqual(responseBody);
    });

    it('should call jobs endpoint with only limit param', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs({ limit: 2 });

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs?limit=2');
        expect(result).toEqual(responseBody);
    });

    it('should call jobs endpoint with limit equals to 0 param', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs({ limit: 0 });

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs?limit=0');
        expect(result).toEqual(responseBody);
    });

    it('should call jobs endpoint with only status param', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs({ status: 'DRAFT' });

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs?status=DRAFT');
        expect(result).toEqual(responseBody);
    });

    it('should call jobs endpoint with only cursor param', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs({ cursor: 'eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9' });

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs?cursor=eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9');
        expect(result).toEqual(responseBody);
    });

    it('should call jobs endpoint with limit and status params', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs({ limit: 2, status: 'OFFER' });

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs?status=OFFER&limit=2');
        expect(result).toEqual(responseBody);
    });

    it('should call jobs endpoint with limit and cursor params', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs({ limit: 2, cursor: 'eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9' });

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs?limit=2&cursor=eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9');
        expect(result).toEqual(responseBody);
    });

    it('should call jobs endpoint with status and cursor params', async () => {
        mockFetch(200, responseBody);
        const result = await fetchJobs({ status: 'INTERVIEWING', cursor: 'eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9' });

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/jobs?status=INTERVIEWING&cursor=eyJjcmVhdGVkX2F0IjoiMjAyNi0xMS0yNSAxNjozMToyOS4wMDAwMDAiLCJpZCI6IjMxOTM3NWVkLWUwYWEtNGYwMC1hMjJlLTkwMWU1YTY3Y2NmZiJ9');
        expect(result).toEqual(responseBody);
    });

    it('should throw an error when code is not 200', async () => {
        mockFetch(500, { code: 500, message: 'Internal server error' });

        try {
            await fetchJobs();
            expect.unreachable();
        } catch (e) {
            expect(e).toBeInstanceOf(ApiError);
            expect((e as ApiError).body).toEqual({
                code: 500,
                message: 'Internal server error',
            });
        }
    });

    it('should throw ApiError with fallback message when body is not JSON', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
            status: 502,
            ok: false,
            json: () => Promise.reject(new SyntaxError('Unexpected token < in JSON')),
        }));

        try {
            await fetchJobs();
            expect.unreachable();
        } catch (e) {
            expect((e as ApiError).body).toEqual({
                code: 502,
                message: 'Invalid error response',
            });
        }
    });

    it('should throw ApiError on network failure', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(
            new TypeError('Failed to fetch')
        ));

        try {
            await fetchJobs();
            expect.unreachable();
        } catch (e) {
            expect((e as ApiError).body).toEqual({
                code: 0,
                message: 'Network error',
            });
        }
    });

    describe('endpoint jobs POST method', () => {
        const payload: CreateJobPayload = {
            "title": "Test Title 6b070d612e537",
            "company": "JobTracker Company",
            "status": "DRAFT",
            "salary_max": null,
        };
        const options: CreateJobOptions = {
            'token': 'token123',
            'idempotencyKey': 'idempotencytestkey123'
        }

        it('should call jobs POST endpoint correctly', async () => {
            const postResponseBody: Job = {
                "id": "6330a6d1-26b1-4744-84df-3f118a632741",
                "title": "Test Title 6b070d612e537",
                "company": "JobTracker Company",
                "status": "DRAFT",
                "salary_max": null,
                "created_at": "2026-11-25T16:31:29+00:00",
                "idempotency_key": "idempotencytestkey123"
            };

            mockFetch(201, postResponseBody);

            const result = await createJob(payload, options);

            expect(globalThis.fetch).toHaveBeenCalledTimes(1);
            expect(globalThis.fetch).toHaveBeenCalledWith(
                '/api/v1/jobs',
                {
                    method: 'POST',
                    body: "{\"title\":\"Test Title 6b070d612e537\",\"company\":\"JobTracker Company\",\"status\":\"DRAFT\",\"salary_max\":null}",
                    headers: {
                        'Authorization': 'Bearer token123',
                        'Content-Type': 'application/json',
                        'Idempotency-Key': 'idempotencytestkey123'
                    }
                }
            );
            expect(result).toEqual(postResponseBody);
        });

        it.each([
            [401, 'Unauthorized'],
            [403, 'Forbidden'],
            [409, 'Conflict'],
            [422, 'Validation failed'],
        ])('should throw an error when code is %s', async (code, message) => {
            mockFetch(code, { code, message });
            try {
                await createJob(payload, options);
                expect.unreachable();
            } catch (e) {
                // ApiError is a runtime class (survives Type Erasure), allowing `instanceof` narrowing in catch blocks without `as` casts.
                expect(e).toBeInstanceOf(ApiError);
                if (e instanceof ApiError) {
                    expect(e.body).toEqual({
                        code,
                        message,
                    });
                }
            }
        });

        it('should go to else when the body is not valid in POST jobs', async () => {
            mockFetch(501, { unexpected: true });

            try {
                await createJob(payload, options);
                expect.unreachable();
            } catch (e) {
                expect(e).toBeInstanceOf(ApiError);
                if (e instanceof ApiError) {
                    expect(e.body).toEqual({
                        code: 501,
                        message: 'Invalid error response',
                    });
                }
            }
        });

        it('should throw ApiError on network failure', async () => {
            vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(
                new TypeError('Failed to fetch')
            ));

            try {
                await createJob(payload, options);
                expect.unreachable();
            } catch (e) {
                expect(e).toBeInstanceOf(ApiError);
                if (e instanceof ApiError) {
                    expect(e.body).toEqual({
                        code: 0,
                        message: 'Network error',
                    });
                }
            }
        });

        it('should throw ApiError with fallback message when body is not JSON', async () => {
            vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
                status: 502,
                ok: false,
                json: () => Promise.reject(new SyntaxError('Unexpected token < in JSON')),
            }));

            try {
                await createJob(payload, options);
                expect.unreachable();
            } catch (e) {
                expect(e).toBeInstanceOf(ApiError);
                if (e instanceof ApiError) {
                    expect(e.body).toEqual({
                        code: 502,
                        message: 'Invalid error response',
                    });
                }
            }
        });
    });
});
