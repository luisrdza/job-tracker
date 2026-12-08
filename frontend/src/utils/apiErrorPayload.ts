import type { ApiErrorResponse } from "../types/job";

// User-Defined Type Guard: validates an `unknown` payload at runtime and narrows it to ApiErrorResponse without unsafe `as` casts.
export default function isValidApiError(error: unknown): error is ApiErrorResponse {
    return (typeof error === 'object'
        && error !== null
        && 'code' in error
        && 'message' in error
        && typeof error.code === 'number'
        && typeof error.message === 'string'
    );
}
