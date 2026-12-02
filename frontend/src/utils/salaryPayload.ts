export function salaryPayload(salaryMax: string | number | null): { readonly salary_max?: number } {
    let salary: number | undefined = undefined;
    if (typeof salaryMax === 'number' && Number.isInteger(salaryMax) && salaryMax > 0) {
        salary = salaryMax;
    } else if (salaryMax !== null && typeof salaryMax === 'string') {
        const salaryTrimmed = salaryMax.trim();
        const salaryNumber = Number(salaryTrimmed);
        if (/^\d+(\.\d+)?$/.test(salaryMax.trim()) && salaryMax.trim() !== '' && !isNaN(salaryNumber) && Number.isInteger(salaryNumber) && salaryNumber > 0) {
            salary = salaryNumber;
        }
    }

    return {
        ...(salary && { salary_max: salary })
    }
}