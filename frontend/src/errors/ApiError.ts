import type { ApiErrorResponse } from '../types/job';

export class ApiError extends Error {
    readonly body: ApiErrorResponse;

    constructor(body: ApiErrorResponse) {
        super(body.message ?? `HTTP ${body.code}`);
        this.name = 'ApiError';
        this.body = body;
    }
}   