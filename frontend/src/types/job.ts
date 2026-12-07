export type JobStatus = 'DRAFT' | 'APPLIED' | 'INTERVIEWING' | 'REJECTED' | 'OFFER';

export interface Job {
    readonly id: string,
    readonly title: string,
    readonly company: string,
    readonly status: JobStatus,
    readonly salary_max: number | null
    readonly idempotency_key: string,
    readonly created_at: string
}

export interface JobListResponse {
    readonly data: readonly Job[],
    readonly next_cursor: string | null
}

export interface GetJobsParams {
    readonly status?: JobStatus,
    readonly limit?: number,
    readonly cursor?: string
}

export interface ApiErrorResponse {
    readonly code: number,
    readonly message?: string
}

export interface CreateJobPayload {
    readonly title: string,
    readonly company: string,
    readonly status: JobStatus,
    readonly salary_max: number | null
}

export interface CreateJobOptions {
    readonly token: string,
    readonly idempotencyKey: string
}