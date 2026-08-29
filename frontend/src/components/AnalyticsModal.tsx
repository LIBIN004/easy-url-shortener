import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Analytics } from '../api/types';

function formatUtcTimestamp(value: string): string {
  const hasTimezone = /Z|[+-]\d{2}:\d{2}$/.test(value);
  const iso = hasTimezone ? value : `${value}Z`;
  return new Date(iso).toLocaleString('en-IN');
}

interface AnalyticsModalProps {
  analytics: Analytics | null;
  loading: boolean;
  onClose: () => void;
}



export default function AnalyticsModal({ analytics, loading, onClose }: AnalyticsModalProps) {
  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="URL analytics"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
          ×
        </button>
        {loading && <p>Loading analytics…</p>}
        {!loading && analytics && (
          <>
            <h3 className="modal__title">Analytics</h3>
            <dl className="modal__meta">
              <dt>Original URL</dt>
              <dd className="modal__meta-value">{analytics.original_url}</dd>
              <dt>Short URL</dt>
              <dd>
                <a href={analytics.short_url} target="_blank" rel="noopener noreferrer">
                  {analytics.short_url}
                </a>
              </dd>
              <dt>Total clicks</dt>
              <dd>{analytics.click_count}</dd>
              <dt>Created on</dt>
              <dd>{formatUtcTimestamp(analytics.created_at)}</dd>
              <dt>Last accessed</dt>
              <dd>
                {analytics.last_accessed_at
                  ? formatUtcTimestamp(analytics.last_accessed_at)
                  : 'Never'}
              </dd>
            </dl>
            <div className="modal__chart">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={analytics.clicks_by_day}>
                  <CartesianGrid stroke="#eef0f3" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="clicks" fill="#2d5f9e" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
