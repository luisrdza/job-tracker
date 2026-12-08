import type { ApiErrorResponse, CreateJobOptions, CreateJobPayload, GetJobsParams, Job, JobListResponse } from "../types/job";
import { ApiError } from "../errors/ApiError";
import isValidApiError from "../utils/apiErrorPayload";

export async function fetchJobs(params?: GetJobsParams): Promise<JobListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set('status', params.status);
    if (params?.limit !== undefined) searchParams.set('limit', String(params.limit));
    if (params?.cursor) searchParams.set('cursor', params.cursor);

    let res: Response;
    try {
        const qs = searchParams.toString();
        const url = qs ? `/api/v1/jobs?${qs}` : '/api/v1/jobs';
        res = await fetch(url);
    } catch {
        throw new ApiError({ code: 0, message: 'Network error' });
    }

    if (res.status !== 200) {
        let error: ApiErrorResponse;
        try {
            // Explicitly type as `unknown` (res.json() returns `any`) so TS enforces runtime narrowing before reading payload fields.
            const raw: unknown = await res.json();
            if (isValidApiError(raw)) {
                // Trust `res.status` as the HTTP status source of truth; use the validated JSON body only for the error message.
                error = { code: res.status, message: raw.message }
            } else {
                error = { code: res.status, message: 'Invalid error response' }
            }
        } catch {
            error = { code: res.status, message: 'Invalid error response' }
        }
        throw new ApiError(error);
    }

    return await res.json() as Promise<JobListResponse>;
}

export async function createJob(payload: CreateJobPayload, options: CreateJobOptions): Promise<Job> {
    let res: Response;
    try {
        res = await fetch('/api/v1/jobs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${options.token}`,
                'Idempotency-Key': options.idempotencyKey,
            },
            body: JSON.stringify(payload)
        });
    } catch {
        throw new ApiError({ code: 0, message: 'Network error' });
    }

    if (res.status !== 201) {
        let error: ApiErrorResponse;
        try {
            const raw: unknown = await res.json();

            if (isValidApiError(raw)) {
                error = { code: res.status, message: raw.message }
            } else {
                error = { code: res.status, message: 'Invalid error response' }
            }
        } catch {
            error = { code: res.status, message: 'Invalid error response' }
        }
        throw new ApiError(error);
    }

    return await res.json() as Job;
}