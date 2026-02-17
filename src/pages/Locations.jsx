import { useState, useCallback } from 'react';
import { getLocationAutocomplete } from '../services/weatherstack';
import './WeatherPages.css';

export default function Locations() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = useCallback(async () => {
    if (!query.trim()) return;
    setError('');
    setLoading(true);
    setData(null);
    try {
      const result = await getLocationAutocomplete(query.trim());
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to search locations');
    } finally {
      setLoading(false);
    }
  }, [query]);

  const results = data?.results ?? data?.location ?? (Array.isArray(data) ? data : null);

  return (
    <section className="weather-page">
      <div className="feature-card">
        <h1>Location Autocomplete</h1>
        <p className="subtitle">Search cities, regions, ZIP codes (Standard plan and above)</p>

        <div className="weather-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), search())}
          placeholder="Type a city or place name"
          className="input-query"
        />
        <button type="button" onClick={search} disabled={loading} className="btn-primary">
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

        {error && <div className="message error">{error}</div>}
      </div>

      {data && (
        <div className="result-card">
          <h2>Results</h2>
          {results && Array.isArray(results) && results.length > 0 ? (
            <ul className="locations-list">
              {results.map((item, i) => (
                <li key={i}>
                  {item.name ?? item.label ?? item}
                  {item.country && `, ${item.country}`}
                  {item.region && ` (${item.region})`}
                  {item.lat != null && item.lon != null && ` · ${item.lat}, ${item.lon}`}
                </li>
              ))}
            </ul>
          ) : (
            <pre className="raw-json">{JSON.stringify(data, null, 2)}</pre>
          )}
        </div>
      )}
    </section>
  );
}
