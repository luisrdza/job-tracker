import { useState, useEffect } from "react";

interface HealthCheck {
    status: string,
    timestamp?: string,
    version?: string,
    database?: string
}

type HealthStatus = 'loading' | 'healthy' | 'degraded';

async function checkHealth(): Promise<HealthStatus> {
    try {
        const res = await fetch('/api/v1/health');
        if (res.status === 200) {
            const data = await res.json() as HealthCheck;
            if (data.status === 'ok') {
                return 'healthy';
            }
        }

        return 'degraded';
    } catch {
        return 'degraded';
    }
}

const SystemHealthBanner = () => {
    const [status, setStatus] = useState<HealthStatus>('loading');

    useEffect(() => {
        let mounted = true;

        async function check() {
            const result = await checkHealth();
            if (mounted) {
                setStatus(result);
            }
        }

        check();

        return () => {
            mounted = false;
        }
    }, []);

    switch (status) {
        case 'loading':
            return <div role="status">Checking system status...</div>
        case 'healthy':
            return <div role="status">System Status: Operational</div>
        case 'degraded':
            return <div role="status">System Status: Service Degraded</div>
    }
}

export default SystemHealthBanner;