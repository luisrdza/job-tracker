export type JobStatus = 'DRAFT' | 'APPLIED' | 'INTERVIEWING' | 'REJECTED' | 'OFFER';

export type Job = {
    readonly id: string,
    readonly title: string,
    readonly company: string,
    readonly status: JobStatus,
    readonly salary_max: number | null
    readonly idempotency_key: string,
    readonly created_at: string
}

export type JobListResponse = {
    readonly data: readonly Job[],
    readonly next_cursor: string | null
}

export type GetJobsParams = {
    readonly status?: JobStatus,
    readonly limit?: number,
    readonly cursor?: string
}

export type ApiErrorResponse = {
    readonly code: number,
    readonly message?: string
}