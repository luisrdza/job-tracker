import { useEffect, useState } from "react";
import { ApiErrorResponse, GetJobsParams, JobListResponse, JobStatus } from "../types/job";
import { fetchJobs } from "../api/jobsApi";
import { ApiError } from "../errors/ApiError";

type StatusList = JobStatus | 'All statuses';
type JobApiStatus = 'loading' | 'error' | 'empty' | 'success';
const jobStatuses: readonly JobStatus[] = ['DRAFT', 'APPLIED', 'INTERVIEWING', 'REJECTED', 'OFFER'];

const JobList = () => {
    const [jobs, setJobs] = useState<JobListResponse | null>(null);
    const [error, setError] = useState<ApiErrorResponse | null>(null);
    const [jobApiStatus, setJobApiStatus] = useState<JobApiStatus>('loading');
    const [statusOption, setStatusOption] = useState<StatusList>('All statuses');
    const [cursor, setCursor] = useState<string | undefined>(undefined);
    const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);

    useEffect(() => {
        let mounted = true;
        setJobApiStatus('loading');

        async function loadJobs() {
            try {
                const params: GetJobsParams = {
                    limit: 10,
                    ...(statusOption !== 'All statuses' && { status: statusOption }),
                    ...(cursor !== undefined && { cursor }),
                };

                const res = await fetchJobs(params);
                if (!mounted) return;
                setJobs(prev => prev && cursor
                    ? { ...prev, data: [...prev.data, ...res.data] }
                    : res
                );
                setNextCursor(res.next_cursor ?? undefined);
                setJobApiStatus(res.data.length === 0 ? 'empty' : 'success');
            } catch (err) {
                if (!mounted) return;
                if (err instanceof ApiError) {
                    setError({ code: err.body.code, message: err.body.message });
                } else {
                    setError({ code: 0, message: "Something went wrong" });
                }
                setNextCursor(undefined);
                setJobApiStatus('error');
            }
        }

        loadJobs();
        return () => {
            mounted = false;
        }
    }, [statusOption, cursor]);

    const handleBtnClick = () => {
        if (nextCursor !== undefined) {
            setCursor(nextCursor);
        }
    };

    const btnDisabled = nextCursor === undefined || jobApiStatus === 'loading';

    return (
        <>
            <label>Filter by status
                <select
                    value={statusOption}
                    onChange={(e) => {
                        setStatusOption(e.target.value as StatusList);
                        setCursor(undefined);
                        setNextCursor(undefined);
                    }}>
                    <option value="All statuses">All statuses</option>
                    {jobStatuses.map((status, i) => (
                        <option key={i} value={status}>{status}</option>
                    ))}
                </select>
            </label>
            <button
                disabled={btnDisabled}
                onClick={handleBtnClick}>
                Load More
            </button>
            {jobApiStatus === 'error' && (
                <div role="alert">{error?.message ?? 'Error fetching jobs'}</div>
            )}
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Company</th>
                        <th>Status</th>
                        <th>Salary</th>
                    </tr>
                </thead>
                <tbody>
                    {jobApiStatus === 'loading' && (<tr><td colSpan={4}>Loading jobs...</td></tr>)}
                    {jobApiStatus === 'empty' && (<tr><td colSpan={4}>No jobs found.</td></tr>)}
                    {jobApiStatus === 'success' && (
                        jobs?.data.map((job) => (
                            <tr key={job.id}>
                                <td>{job.title}</td>
                                <td>{job.company}</td>
                                <td>{job.status}</td>
                                <td>{job.salary_max}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </>
    );
}

export default JobList;
