/**
 * Weatherstack API client
 * Docs: https://weatherstack.com/documentation
 * Free plan: Current weather only. Historical, Forecast, Marine, Autocomplete need higher plans.
 */

const BASE = 'https://api.weatherstack.com';
const KEY = import.meta.env.VITE_WEATHERSTACK_KEY || '';

function buildParams(params) {
  const search = new URLSearchParams({ access_key: KEY, ...params });
  return search.toString();
}

/** Plan limit error codes from Weatherstack docs */
const PLAN_LIMIT_CODES = new Set([603, 604, 609]);
const FRIENDLY_PLAN_MSG =
  ' This feature requires a higher Weatherstack plan (Standard or Professional). Current weather works on the free plan.';

function getErrorMessage(res, data) {
  if (data && data.error) {
    const info = data.error.info || data.error.type || 'API error';
    const code = data.error.code;
    if (code != null && PLAN_LIMIT_CODES.has(code)) {
      return info + FRIENDLY_PLAN_MSG;
    }
    return info;
  }
  if (data && typeof data.message === 'string') return data.message;
  if (!res.ok) {
    if (res.status === 404) return 'This endpoint is not available on your plan.' + FRIENDLY_PLAN_MSG;
    if (res.status === 429) return 'Too many requests. Try again later or upgrade your plan.';
    if (res.status >= 500) return 'Weather service is temporarily unavailable. Try again later.';
  }
  return 'Request failed. Check your connection or try again.';
}

async function handleResponse(res) {
  let data;
  const contentType = res.headers.get('content-type') || '';
  try {
    data = contentType.includes('application/json') ? await res.json() : null;
  } catch {
    data = null;
  }
  const message = getErrorMessage(res, data);
  if (data && data.error) throw new Error(message);
  if (!res.ok) throw new Error(message);
  return data;
}

export async function getCurrentWeather(query, units = 'm') {
  const qs = buildParams({ query, units });
  const res = await fetch(`${BASE}/current?${qs}`);
  return handleResponse(res);
}

export async function getHistoricalWeather(query, historicalDate, options = {}) {
  const { units = 'm', hourly = 0, interval } = options;
  const params = { query, historical_date: historicalDate, units, hourly: hourly ? 1 : 0 };
  if (hourly && interval) params.interval = interval;
  const qs = buildParams(params);
  const res = await fetch(`${BASE}/historical?${qs}`);
  return handleResponse(res);
}

export async function getHistoricalTimeSeries(query, startDate, endDate, options = {}) {
  const { units = 'm', hourly = 0, interval } = options;
  const params = {
    query,
    historical_date_start: startDate,
    historical_date_end: endDate,
    units,
    hourly: hourly ? 1 : 0,
  };
  if (hourly && interval) params.interval = interval;
  const qs = buildParams(params);
  const res = await fetch(`${BASE}/historical?${qs}`);
  return handleResponse(res);
}

export async function getForecast(query, forecastDays = 7, options = {}) {
  const { units = 'm', hourly = 0, interval } = options;
  const params = { query, forecast_days: Math.min(14, Math.max(1, forecastDays)), units, hourly: hourly ? 1 : 0 };
  if (hourly && interval) params.interval = interval;
  const qs = buildParams(params);
  const res = await fetch(`${BASE}/forecast?${qs}`);
  return handleResponse(res);
}

export async function getMarineWeather(latitude, longitude, options = {}) {
  const { units = 'm' } = options;
  const query = `${latitude},${longitude}`;
  const qs = buildParams({ query, units });
  const res = await fetch(`${BASE}/marine?${qs}`);
  return handleResponse(res);
}

export async function getLocationAutocomplete(query) {
  const qs = buildParams({ query });
  const res = await fetch(`${BASE}/autocomplete?${qs}`);
  return handleResponse(res);
}
