import { useState } from 'react';
import { getForecast } from '../services/weatherstack';
import './WeatherPages.css';

export default function Forecast() {
  const [query, setQuery] = useState('');
  const [days, setDays] = useState(7);
  const [units, setUnits] = useState('m');
  const [hourly, setHourly] = useState(false);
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
      const result = await getForecast(query.trim(), days, { units, hourly });
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to fetch forecast');
    } finally {
      setLoading(false);
    }
  }

  const forecast = data?.forecast;
  const loc = data?.location;

  return (
    <section className="weather-page">
      <div className="feature-card">
        <h1>Weather Forecast</h1>
        <p className="subtitle">Up to 14-day forecast (Professional plan and above)</p>

        <form onSubmit={handleSubmit} className="weather-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Location (e.g. London)"
          className="input-query"
        />
        <div className="row-inputs">
          <select value={units} onChange={(e) => setUnits(e.target.value)} className="input-units">
            <option value="m">Metric</option>
            <option value="f">Fahrenheit</option>
            <option value="s">Scientific</option>
          </select>
          <label className="number-label">
            Days: <input type="number" min={1} max={14} value={days} onChange={(e) => setDays(Number(e.target.value))} className="input-number" />
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={hourly} onChange={(e) => setHourly(e.target.checked)} />
            Hourly
          </label>
        </div>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Fetching…' : 'Get Forecast'}
        </button>
      </form>

        {error && <div className="message error">{error}</div>}
      </div>

      {data && forecast && loc && (
        <div className="result-card">
          <h2>{loc.name}, {loc.country}</h2>
          <div className="forecast-days">
            {Object.entries(forecast).map(([dateKey, day]) => (
              <div key={dateKey} className="forecast-day">
                <h3>{dateKey}</h3>
                <p>Min: {day.mintemp}° · Max: {day.maxtemp}° · Avg: {day.avgtemp}°</p>
                {day.uv_index != null && <p>UV: {day.uv_index}</p>}
                {day.hourly && Object.entries(day.hourly).slice(0, 6).map(([time, h]) => (
                  <div key={time} className="forecast-hour">
                    {time}:00 — {h.temperature}° · {h.weather_descriptions?.[0]}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
