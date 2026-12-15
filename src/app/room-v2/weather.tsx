"use client";

import { useEffect, useState } from "react";
import styles from "./weather.module.css";

const zone = "America/Los_Angeles";
const clock = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" });
const hour = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", hourCycle: "h23" });
const endpoint = "https://api.open-meteo.com/v1/forecast?latitude=47.6062&longitude=-122.3321" +
  "&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=sunrise,sunset" +
  "&temperature_unit=fahrenheit&timezone=America%2FLos_Angeles&forecast_days=1";

export type Weather = {
  type: "clear" | "cloudy" | "rain" | "fog" | "snow";
  label: string;
  temperature: number;
  feelsLike: number;
  sunrise: string;
  sunset: string;
  night: boolean;
};

export function isSeattleNight(weather?: Weather | null) {
  if (weather) return weather.night;
  const h = Number(hour.format());
  return h < 7 || h >= 19;
}

// Open-Meteo returns ISO strings with local Seattle times and no offset.
function localTime(value: string) {
  const match = /^\d{4}-\d\d-\d\dT(\d\d):(\d\d)/.exec(value);
  if (!match) throw new Error("Invalid sunrise or sunset");
  const h = Number(match[1]);
  return `${h % 12 || 12}:${match[2]} ${h < 12 ? "AM" : "PM"}`;
}

function condition(code: number): Pick<Weather, "type" | "label"> {
  if (code <= 1) return { type: "clear", label: code ? "Mostly clear" : "Clear" };
  if (code <= 3) return { type: "cloudy", label: code === 2 ? "Partly cloudy" : "Overcast" };
  if (code === 45 || code === 48) return { type: "fog", label: "Fog" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { type: "snow", label: "Snow" };
  return { type: "rain", label: code >= 95 ? "Thunderstorms" : code < 60 ? "Drizzle" : "Rain" };
}

const ttl = 15 * 60 * 1000;
const key = "seattle-weather-v1";
type Forecast = { result: Weather; expires: number };
let pending: Promise<Forecast> | undefined;

async function forecast(): Promise<Forecast> {
  let data;
  let expires = Date.now() + ttl;
  try {
    const cache = JSON.parse(sessionStorage.getItem(key) || "null");
    const age = Date.now() - cache?.saved;
    if (age >= 0 && age < ttl) {
      data = cache.data;
      expires = cache.saved + ttl;
    }
  } catch { /* Storage may be disabled. */ }
  const cached = !!data;
  if (!cached) {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Weather unavailable");
    data = await response.json();
  }
  const { current, daily } = data;
  if (![current.temperature_2m, current.apparent_temperature, current.weather_code].every(Number.isFinite)
      || ![0, 1].includes(current.is_day)) throw new Error("Invalid weather data");
  const result = {
    ...condition(current.weather_code),
    temperature: Math.round(current.temperature_2m),
    feelsLike: Math.round(current.apparent_temperature),
    sunrise: localTime(daily.sunrise[0]),
    sunset: localTime(daily.sunset[0]),
    night: current.is_day === 0,
  };
  if (!cached) {
    try { sessionStorage.setItem(key, JSON.stringify({ saved: expires - ttl, data })); } catch { /* Optional cache. */ }
  }
  return { result, expires };
}

export function useWeather(enabled: boolean) {
  const [weather, setWeather] = useState<Weather | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let until = 0;
    function refresh() {
      if (document.hidden || Date.now() < until) return;
      until = Date.now() + ttl;
      pending ??= forecast().finally(() => { pending = undefined; });
      pending.then(({result, expires}) => {
        until = expires;
        if (active) setWeather(result);
      }, () => { if (active) setWeather(null); });
    }
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled]);
  return enabled ? weather : null;
}

export function WeatherDetails({ weather }: { weather: Weather | null }) {
  const [now, setNow] = useState(() => clock.format());
  useEffect(() => {
    const timer = setInterval(() => setNow(clock.format()), 10000);
    return () => clearInterval(timer);
  }, []);
  return <div className={styles.report}>
    <div className={styles.row}><strong>Seattle</strong><span>{now} PT</span></div>
    {weather ? <>
      <div className={styles.row}><strong>{weather.temperature}°F · {weather.label}</strong>
        <span>Feels like {weather.feelsLike}°F</span></div>
      <div className={styles.row}><span>Sunrise {weather.sunrise}</span><span>Sunset {weather.sunset}</span></div>
    </> : <span>Live conditions unavailable.</span>}
    <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather by Open-Meteo ↗</a>
  </div>;
}
