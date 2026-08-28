import type { ShortUrlItem, Analytics, StatsResponse } from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body?.detail) {
        message = Array.isArray(body.detail)
          ? body.detail.map((d: { msg: string }) => d.msg).join(', ')
          : body.detail;
      }
    } catch {
      // ignore body parse errors
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export async function createShortUrl(originalUrl: string): Promise<ShortUrlItem> {
  const res = await fetch(`${API_BASE}/api/urls`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ original_url: originalUrl }),
  });
  return handle<ShortUrlItem>(res);
}

export async function fetchUrls(page: number, pageSize = 10): Promise<ShortUrlItem[]> {
  const res = await fetch(`${API_BASE}/api/urls?page=${page}&page_size=${pageSize}`);
  return handle<ShortUrlItem[]>(res);
}

export async function fetchUrlCount(): Promise<number> {
  const res = await fetch(`${API_BASE}/api/urls/count`);
  const body = await handle<{ total: number }>(res);
  return body.total;
}

export async function fetchAnalytics(id: number): Promise<Analytics> {
  const res = await fetch(`${API_BASE}/api/urls/${id}/analytics`);
  return handle<Analytics>(res);
}

export async function fetchStats(days = 11): Promise<StatsResponse> {
  const res = await fetch(`${API_BASE}/api/stats?days=${days}`);
  return handle<StatsResponse>(res);
}

export { API_BASE };
