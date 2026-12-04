import { useEffect, useState } from "react";
import { ApiErrorResponse, GetJobsParams, JobListResponse, JobStatus } from "../types/job";
import { fetchJobs } from "../api/jobsApi";
import { ApiError } from "../errors/ApiError";

type StatusList = JobStatus | 'All statuses';
type ApiStatus =
    | { readonly status: 'loading'; }
    | { readonly status: 'error'; readonly error: ApiErrorResponse }
    | { readonly status: 'empty'; }
    | { readonly status: 'success'; readonly jobs: JobListResponse }

const jobStatuses: readonly JobStatus[] = ['DRAFT', 'APPLIED', 'INTERVIEWING', 'REJECTED', 'OFFER'];

const JobList = () => {
    const [jobApiStatus, setJobApiStatus] = useState<ApiStatus>({ status: 'loading' });
    const [statusOption, setStatusOption] = useState<StatusList>('All statuses');
    const [cursor, setCursor] = useState<string | undefined>(undefined);

    useEffect(() => {
        let mounted = true;
        if (cursor === undefined) {
            setJobApiStatus({ status: 'loading' });
        }

        async function loadJobs() {
            try {
                const params: GetJobsParams = {
                    limit: 10,
                    ...(statusOption !== 'All statuses' && { status: statusOption }),
                    ...(cursor !== undefined && { cursor }),
                };

                const res = await fetchJobs(params);
                if (!mounted) return;
                if (res.data.length === 0 && cursor === undefined) {
                    setJobApiStatus({ status: 'empty' });
                } else {
                    setJobApiStatus(prev => prev.status === 'success' && cursor !== undefined ? (
                        {
                            ...prev,
                            jobs: {
                                ...prev.jobs,
                                data: [...prev.jobs.data, ...res.data],
                                next_cursor: res.next_cursor
                            },
                            status: 'success',
                        }) : ({
                            jobs: res,
                            status: 'success',
                        })
                    );
                }
            } catch (err) {
                if (!mounted) return;
                if (err instanceof ApiError) {
                    setJobApiStatus({ status: 'error', error: err.body });
                } else {
                    setJobApiStatus({ status: 'error', error: { code: 0, message: "Something went wrong" } });
                }
            }
        }

        loadJobs();
        return () => {
            mounted = false;
        }
    }, [statusOption, cursor]);

    const handleBtnClick = () => {
        if (jobApiStatus.status === 'success' && jobApiStatus.jobs.next_cursor !== null) {
            setCursor(jobApiStatus.jobs.next_cursor);
        }
    };

    const btnDisabled = jobApiStatus.status !== 'success' || jobApiStatus.jobs.next_cursor === null;

    return (
        <>
            <label>Filter by status
                <select
                    value={statusOption}
                    onChange={(e) => {
                        setStatusOption(e.target.value as StatusList);
                        setCursor(undefined);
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
            {jobApiStatus.status === 'error' && (
                <div role="alert">{jobApiStatus.error.message ?? 'Error fetching jobs'}</div>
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
                    {jobApiStatus.status === 'loading' && (<tr><td colSpan={4}>Loading jobs...</td></tr>)}
                    {jobApiStatus.status === 'empty' && (<tr><td colSpan={4}>No jobs found.</td></tr>)}
                    {jobApiStatus.status === 'success' && (
                        jobApiStatus.jobs.data.map((job) => (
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
