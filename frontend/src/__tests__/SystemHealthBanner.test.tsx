import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import SystemHealthBanner from "../components/SystemHealthBanner";

function mockFetch(status: number, body: object = {}) {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
        status,
        ok: status >= 200 && status < 300,
        json: () => Promise.resolve(body),
    }));
}

describe('SystemHealthBanner', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('shows loading state', () => {
        globalThis.fetch = vi.fn().mockReturnValue(new Promise(() => { }));
        render(<SystemHealthBanner />);
        expect(screen.getByRole('status')).toHaveTextContent('Checking system status...');
    });

    it('shows healthy state', async () => {
        mockFetch(200, { status: 'ok', timestamp: '2026-11-25T16:36:01Z' });
        render(<SystemHealthBanner />);

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/health');
        expect(await screen.findByRole('status')).toHaveTextContent('System Status: Operational');
    });

    it('shows degraded state', async () => {
        mockFetch(503);
        render(<SystemHealthBanner />);

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/health');
        expect(await screen.findByRole('status')).toHaveTextContent('System Status: Service Degraded');
    });
});
