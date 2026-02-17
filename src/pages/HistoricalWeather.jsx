import { useState } from 'react';
import { getHistoricalWeather, getHistoricalTimeSeries } from '../services/weatherstack';
import './WeatherPages.css';

const INTERVALS = ['1', '3', '6', '12', '24'];

export default function HistoricalWeather() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('single');
  const [singleDate, setSingleDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [units, setUnits] = useState('m');
  const [hourly, setHourly] = useState(false);
  const [interval, setInterval] = useState('3');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setError('');
    setLoading(true);
    setData(null);
    try {
      if (mode === 'single') {
        if (!singleDate) throw new Error('Pick a date');
        const result = await getHistoricalWeather(query.trim(), singleDate, { units, hourly, interval: hourly ? interval : undefined });
        setData(result);
      } else {
        if (!startDate || !endDate) throw new Error('Pick start and end dates');
        const result = await getHistoricalTimeSeries(query.trim(), startDate, endDate, { units, hourly, interval: hourly ? interval : undefined });
        setData(result);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch historical weather');
    } finally {
      setLoading(false);
    }
  }

  const hist = data?.historical;
  const loc = data?.location;

  return (
    <section className="weather-page">
      <div className="feature-card">
        <h1>Historical Weather</h1>
        <p className="subtitle">Past weather by date or date range (Standard plan and above)</p>

        <form onSubmit={handleSubmit} className="weather-form historical-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Location (e.g. New York)"
          className="input-query"
        />
        <select value={units} onChange={(e) => setUnits(e.target.value)} className="input-units">
          <option value="m">Metric</option>
          <option value="f">Fahrenheit</option>
          <option value="s">Scientific</option>
        </select>
        <div className="mode-toggle">
          <label><input type="radio" name="mode" checked={mode === 'single'} onChange={() => setMode('single')} /> Single date</label>
          <label><input type="radio" name="mode" checked={mode === 'range'} onChange={() => setMode('range')} /> Date range (max 60 days)</label>
        </div>
        {mode === 'single' && (
          <input type="date" value={singleDate} onChange={(e) => setSingleDate(e.target.value)} className="input-date" />
        )}
        {mode === 'range' && (
          <div className="date-range">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input-date" />
            <span>to</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input-date" />
          </div>
        )}
        <label className="checkbox-label">
          <input type="checkbox" checked={hourly} onChange={(e) => setHourly(e.target.checked)} />
          Hourly breakdown
        </label>
        {hourly && (
          <select value={interval} onChange={(e) => setInterval(e.target.value)} className="input-units">
            {INTERVALS.map((i) => (
              <option key={i} value={i}>{i}h interval</option>
            ))}
          </select>
        )}
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Fetching…' : 'Get Historical'}
        </button>
      </form>

        {error && <div className="message error">{error}</div>}
      </div>

      {data && hist && loc && (
        <div className="result-card">
          <h2>{loc.name}, {loc.country}</h2>
          <div className="historical-days">
            {Object.entries(hist).map(([dateKey, day]) => (
              <div key={dateKey} className="historical-day">
                <h3>{day.date}</h3>
                <p>Min: {day.mintemp}° · Max: {day.maxtemp}° · Avg: {day.avgtemp}°</p>
                {day.sunhour != null && <p>Sun hours: {day.sunhour}</p>}
                {day.uv_index != null && <p>UV: {day.uv_index}</p>}
                {day.astro && (
                  <p className="astro-small">Sunrise {day.astro.sunrise} · Sunset {day.astro.sunset}</p>
                )}
                {day.hourly && day.hourly.length > 0 && (
                  <div className="hourly-list">
                    <h4>Hourly</h4>
                    <div className="hourly-grid">
                      {day.hourly.slice(0, 8).map((h, i) => (
                        <div key={i} className="hourly-item">
                          <span>{String(h.time).padStart(4, '0').replace(/(\d{2})(\d{2})/, '$1:$2')}</span>
                          <span>{h.temperature}°</span>
                          <span>{h.weather_descriptions?.[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
