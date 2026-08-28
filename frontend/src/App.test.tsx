import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';
import * as api from './api/client';

vi.mock('./api/client', () => ({
  fetchUrls: vi.fn(),
  fetchUrlCount: vi.fn(),
  fetchStats: vi.fn(),
  fetchAnalytics: vi.fn(),
  createShortUrl: vi.fn(),
}));

const sampleUrls = [
  {
    id: 1,
    original_url: 'https://www.example.com/one',
    short_code: 'MQ==',
    short_url: 'http://localhost:8000/MQ==',
    created_at: '2026-08-20T10:00:00',
    click_count: 3,
  },
];

describe('App', () => {
  beforeEach(() => {
    vi.mocked(api.fetchUrls).mockResolvedValue(sampleUrls);
    vi.mocked(api.fetchUrlCount).mockResolvedValue(1);
    vi.mocked(api.fetchStats).mockResolvedValue({
      points: [{ date: '2026-08-20', clicks: 2, creations: 1 }],
    });
  });

  it('renders the header, hero, and recent URLs section', async () => {
    render(<App />);

    expect(screen.getByText('Easy URL Shortener')).toBeInTheDocument();
    expect(screen.getByText('Simplify your URL')).toBeInTheDocument();
    expect(screen.getByText('Recent URLs')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('https://www.example.com/one')).toBeInTheDocument();
    });
  });

  it('renders the statistics section with a chart title', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('Statistics')).toBeInTheDocument();
      expect(screen.getByText('Recent Statistics of Click Counts')).toBeInTheDocument();
    });
  });

  it('shows a load error if fetching URLs fails', async () => {
    vi.mocked(api.fetchUrls).mockRejectedValue(new Error('network down'));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('network down');
  });
});
