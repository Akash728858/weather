import { useState } from 'react';
import { getCurrentWeather } from '../services/weatherstack';
import './WeatherPages.css';

const UNITS = { m: 'Metric (°C, km/h)', f: 'Fahrenheit (°F, mph)', s: 'Scientific (K, m/s)' };

export default function CurrentWeather() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState('m');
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
      const result = await getCurrentWeather(query.trim(), units);
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to fetch weather');
    } finally {
      setLoading(false);
    }
  }

  const c = data?.current;
  const loc = data?.location;

  return (
    <section className="weather-page">
      <div className="feature-card">
        <h1>Current Weather</h1>
        <p className="subtitle">Real-time weather for any city, ZIP, IP, or coordinates</p>

        <form onSubmit={handleSubmit} className="weather-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. New York, 10001, or 40.71,-74.00"
          className="input-query"
        />
        <select value={units} onChange={(e) => setUnits(e.target.value)} className="input-units">
          {Object.entries(UNITS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Fetching…' : 'Get Weather'}
        </button>
      </form>

        {error && <div className="message error">{error}</div>}
      </div>

      {data && c && loc && (
        <div className="current-card result-card">
          <div className="current-header">
            <div>
              <h2>{loc.name}, {loc.region && `${loc.region}, `}{loc.country}</h2>
              <p className="meta">{loc.localtime} · {loc.timezone_id}</p>
            </div>
            {c.weather_icons?.[0] && (
              <img src={c.weather_icons[0]} alt="" className="weather-icon" />
            )}
          </div>
          <p className="description">{c.weather_descriptions?.[0]}</p>
          <div className="temp-row">
            <span className="temp">{c.temperature}°</span>
            <span className="feelslike">Feels like {c.feelslike}°</span>
          </div>
          <div className="grid-2">
            <div className="stat"><span className="label">Wind</span><span>{c.wind_speed} km/h {c.wind_dir}</span></div>
            <div className="stat"><span className="label">Humidity</span><span>{c.humidity}%</span></div>
            <div className="stat"><span className="label">Pressure</span><span>{c.pressure} mb</span></div>
            <div className="stat"><span className="label">UV Index</span><span>{c.uv_index}</span></div>
            <div className="stat"><span className="label">Visibility</span><span>{c.visibility} km</span></div>
            <div className="stat"><span className="label">Precip</span><span>{c.precip} mm</span></div>
          </div>
          {c.astro && (
            <div className="astro">
              <h3>Sun & Moon</h3>
              <p>Sunrise {c.astro.sunrise} · Sunset {c.astro.sunset}</p>
              <p>Moon: {c.astro.moon_phase} ({c.astro.moon_illumination}% illumination)</p>
            </div>
          )}
          {c.air_quality && (
            <div className="air-quality">
              <h3>Air quality</h3>
              <p>EPA index: {c.air_quality['us-epa-index']} · PM2.5: {c.air_quality.pm2_5} μg/m³</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
