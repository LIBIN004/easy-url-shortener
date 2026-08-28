import { useEffect, useState, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import UrlTable from './components/UrlTable';
import Pagination from './components/Pagination';
import Statistics from './components/Statistics';
import AnalyticsModal from './components/AnalyticsModal';
import { createShortUrl, fetchUrls, fetchUrlCount, fetchAnalytics, fetchStats } from './api/client';
import type { ShortUrlItem, Analytics, StatsPoint } from './api/types';
import './App.css';

const PAGE_SIZE = 10;

function App() {
  const [urls, setUrls] = useState<ShortUrlItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState<StatsPoint[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const loadUrls = useCallback(async (targetPage: number) => {
    try {
      const [items, count] = await Promise.all([
        fetchUrls(targetPage, PAGE_SIZE),
        fetchUrlCount(),
      ]);
      setUrls(items);
      setTotalCount(count);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load URLs.');
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetchStats(11);
      setStats(res.points);
    } catch {
      // stats are supplementary; ignore failures quietly
    }
  }, []);

  useEffect(() => {
    loadUrls(page);
  }, [page, loadUrls]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
  const handleFocus = () => loadUrls(page);
  window.addEventListener('focus', handleFocus);
  return () => window.removeEventListener('focus', handleFocus);
}, [page, loadUrls]);

  const handleShorten = async (url: string) => {
    await createShortUrl(url);
    setPage(1);
    await loadUrls(1);
    await loadStats();
  };

  const handleAnalytics = async (id: number) => {
    setAnalyticsOpen(true);
    setAnalyticsLoading(true);
    try {
      const data = await fetchAnalytics(id);
      setAnalytics(data);
    } catch {
      setAnalytics(null);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  return (
    <div className="app">
      <Header />
      <Hero onShorten={handleShorten} />

      <main className="app__main">
        <h2 className="section-title">Recent URLs</h2>
        {loadError && <p className="load-error" role="alert">{loadError}</p>}
        <UrlTable urls={urls} onAnalytics={handleAnalytics} />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

        <Statistics points={stats} />
      </main>

      {analyticsOpen && (
        <AnalyticsModal
          analytics={analytics}
          loading={analyticsLoading}
          onClose={() => setAnalyticsOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
