import type { ShortUrlItem } from '../api/types';

interface UrlTableProps {
  urls: ShortUrlItem[];
  onAnalytics: (id: number) => void;
}

function formatDate(iso: string): string {
  const hasTimezone = /Z|[+-]\d{2}:\d{2}$/.test(iso);
  const d = new Date(hasTimezone ? iso : `${iso}Z`);
  const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
  const day = d.getDate();
  const month = d.toLocaleDateString('en-US', { month: 'long' });
  const year = d.getFullYear();
  const suffix =
    day % 10 === 1 && day !== 11
      ? 'st'
      : day % 10 === 2 && day !== 12
      ? 'nd'
      : day % 10 === 3 && day !== 13
      ? 'rd'
      : 'th';
  return `${weekday} ${day}${suffix} ${month}, ${year}`;
}

export default function UrlTable({ urls, onAnalytics }: UrlTableProps) {
  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // clipboard may be unavailable (e.g. insecure context) — fail silently
    }
  };

  const handleVisit = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (urls.length === 0) {
    return (
      <div className="url-table__empty">
        No shortened URLs yet — be the first to shorten one above.
      </div>
    );
  }

  return (
    <table className="url-table" role="table">
      <thead>
        <tr>
          <th>Original URL</th>
          <th>Short URL</th>
          <th aria-label="Visit" />
          <th aria-label="Copy" />
          <th>Created on</th>
          <th>Clicks</th>
          <th aria-label="Analytics" />
        </tr>
      </thead>
      <tbody>
        {urls.map((u, idx) => (
          <tr key={u.id} className={idx % 2 === 1 ? 'url-table__row--alt' : undefined}>
            <td className="url-table__original" title={u.original_url}>
              {u.original_url}
            </td>
            <td className="url-table__short">
              <a href={u.short_url} target="_blank" rel="noopener noreferrer">
                {u.short_url}
              </a>
            </td>
            <td>
              <button
                type="button"
                className="icon-btn icon-btn--visit"
                title="Visit short URL"
                aria-label="Visit short URL"
                onClick={() => handleVisit(u.short_url)}
              >
                ⇗
              </button>
            </td>
            <td>
              <button
                type="button"
                className="icon-btn icon-btn--copy"
                title="Copy short URL"
                aria-label="Copy short URL"
                onClick={() => handleCopy(u.short_url)}
              >
                ⧉
              </button>
            </td>
            <td className="url-table__date">{formatDate(u.created_at)}</td>
            <td className="url-table__clicks">{u.click_count}</td>
            <td>
              <button
                type="button"
                className="analytics-btn"
                onClick={() => onAnalytics(u.id)}
              >
                📊 Analytics
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
