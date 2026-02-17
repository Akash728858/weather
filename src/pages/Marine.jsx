import { useState } from 'react';
import { getMarineWeather } from '../services/weatherstack';
import './WeatherPages.css';

export default function Marine() {
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [units, setUnits] = useState('m');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      setError('Enter valid latitude and longitude');
      return;
    }
    setError('');
    setLoading(true);
    setData(null);
    try {
      const result = await getMarineWeather(latitude, longitude, { units });
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to fetch marine weather');
    } finally {
      setLoading(false);
    }
  }

  const marine = data?.marine;
  const loc = data?.location;

  return (
    <section className="weather-page">
      <div className="feature-card">
        <h1>Marine Weather</h1>
        <p className="subtitle">Weather by coordinates over water (Standard plan and above)</p>

        <form onSubmit={handleSubmit} className="weather-form marine-form">
        <div className="coords-row">
          <input
            type="text"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            placeholder="Latitude (e.g. 40.71)"
            className="input-query"
          />
          <input
            type="text"
            value={lon}
            onChange={(e) => setLon(e.target.value)}
            placeholder="Longitude (e.g. -74.00)"
            className="input-query"
          />
        </div>
        <select value={units} onChange={(e) => setUnits(e.target.value)} className="input-units">
          <option value="m">Metric</option>
          <option value="f">Fahrenheit</option>
          <option value="s">Scientific</option>
        </select>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Fetching…' : 'Get Marine Weather'}
        </button>
      </form>

        {error && <div className="message error">{error}</div>}
      </div>

      {data && (marine || loc) && (
        <div className="result-card">
          {loc && <h2>{loc.name || `${lat}, ${lon}`} {loc.country && `· ${loc.country}`}</h2>}
          {marine && (
            <div className="marine-stats">
              {marine.water_temperature != null && <div className="stat"><span className="label">Water temp</span><span>{marine.water_temperature}°</span></div>}
              {marine.wave_height != null && <div className="stat"><span className="label">Wave height</span><span>{marine.wave_height} m</span></div>}
              {marine.wave_period != null && <div className="stat"><span className="label">Wave period</span><span>{marine.wave_period} s</span></div>}
              {marine.wind_speed != null && <div className="stat"><span className="label">Wind</span><span>{marine.wind_speed} km/h {marine.wind_dir}</span></div>}
              {marine.visibility != null && <div className="stat"><span className="label">Visibility</span><span>{marine.visibility} km</span></div>}
              {marine.pressure != null && <div className="stat"><span className="label">Pressure</span><span>{marine.pressure} mb</span></div>}
            </div>
          )}
          {!marine && data.current && (
            <p className="fallback">Marine-specific fields may not be returned for this plan. Current weather at coordinates:</p>
          )}
          {data.current && (
            <div className="grid-2">
              <div className="stat"><span className="label">Temperature</span><span>{data.current.temperature}°</span></div>
              <div className="stat"><span className="label">Feels like</span><span>{data.current.feelslike}°</span></div>
              <div className="stat"><span className="label">Wind</span><span>{data.current.wind_speed} km/h</span></div>
              <div className="stat"><span className="label">Description</span><span>{data.current.weather_descriptions?.[0]}</span></div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
