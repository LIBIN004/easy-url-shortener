import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import UrlTable from './UrlTable';
import type { ShortUrlItem } from '../api/types';

const sample: ShortUrlItem[] = [
  {
    id: 1,
    original_url: 'https://www.example.com/one',
    short_code: 'MQ==',
    short_url: 'http://localhost:8000/MQ==',
    created_at: '2026-08-20T10:00:00',
    click_count: 3,
  },
  {
    id: 2,
    original_url: 'https://www.example.com/two',
    short_code: 'Mg==',
    short_url: 'http://localhost:8000/Mg==',
    created_at: '2026-08-21T10:00:00',
    click_count: 5,
  },
];

describe('UrlTable', () => {
  it('shows an empty state when there are no URLs', () => {
    render(<UrlTable urls={[]} onAnalytics={vi.fn()} />);
    expect(screen.getByText(/no shortened urls yet/i)).toBeInTheDocument();
  });

  it('renders a row per URL with original url, short url, and click count', () => {
    render(<UrlTable urls={sample} onAnalytics={vi.fn()} />);

    expect(screen.getByText('https://www.example.com/one')).toBeInTheDocument();
    expect(screen.getByText('https://www.example.com/two')).toBeInTheDocument();
    expect(screen.getByText('http://localhost:8000/MQ==')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('renders one Analytics button per row and calls onAnalytics with the right id', () => {
    const onAnalytics = vi.fn();
    render(<UrlTable urls={sample} onAnalytics={onAnalytics} />);

    const buttons = screen.getAllByRole('button', { name: /analytics/i });
    expect(buttons).toHaveLength(2);

    fireEvent.click(buttons[1]);
    expect(onAnalytics).toHaveBeenCalledWith(2);
  });
});
