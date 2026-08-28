import { useState, type FormEvent } from 'react';

interface HeroProps {
  onShorten: (url: string) => Promise<void>;
}

export default function Hero({ onShorten }: HeroProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter a URL to shorten.');
      return;
    }
    if (!/^https?:\/\/.+\..+/.test(trimmed)) {
      setError('Please enter a valid URL starting with http:// or https://');
      return;
    }

    setSubmitting(true);
    try {
      await onShorten(trimmed);
      setValue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="hero">
      <h2 className="hero__heading">Simplify your URL</h2>
      <form className="hero__form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          className="hero__input"
          placeholder="Enter your orginal URL eg. http://demos.nelliwinne.net/URLShorterner/"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Original URL"
        />
        <button type="submit" className="hero__button" disabled={submitting}>
          <span className="hero__button-icon" aria-hidden="true">🔗</span>
          {submitting ? 'Shortening...' : 'Shorten URL'}
        </button>
      </form>
      {error && <p className="hero__error" role="alert">{error}</p>}
      <p className="hero__helper">All the Shorted URL and their analytics are public...</p>
    </section>
  );
}
