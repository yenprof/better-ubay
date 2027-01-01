import { useEffect, useState } from 'react';
import { CloudSun, MapPin, ThermometerSun, Wind } from 'lucide-react';
import BarangayBoundaryMap from './BarangayBoundaryMap';
import type { UbayBarangayBoundaryCollection } from '../domain/barangayBoundaries';
import {
  loadUbayBarangayBoundaries,
  UBAY_BARANGAY_BOUNDARY_DATASET,
} from '../data/browser/barangayBoundaries';
import { formatMessage } from '../i18n/locale';
import { useI18n } from '../i18n/useI18n';

const WEATHER_TIMEOUT_MS = 10_000;
const STALE_AFTER_MS = 60 * 60 * 1000;

interface Weather {
  temperature: number;
  apparent: number;
  wind: number;
  code: number;
  time: string | null;
  isStale: boolean;
}

function parseManilaTimestamp(value: string | null): number | null {
  if (!value) return null;
  const hasOffset = /[zZ]|[+-]\d{2}:\d{2}$/.test(value);
  const parsed = Date.parse(hasOffset ? value : `${value}+08:00`);
  return Number.isNaN(parsed) ? null : parsed;
}

function formatWeatherTime(value: string): string {
  const timeMatch = /T(\d{2}:\d{2})/.exec(value);
  return timeMatch ? `${timeMatch[1]} PHT` : value;
}

export default function CivicMap() {
  const { messages } = useI18n();
  const [weather, setWeather] = useState<Weather | null>(null);
  const [failed, setFailed] = useState(false);
  const [boundaries, setBoundaries] =
    useState<UbayBarangayBoundaryCollection | null>(null);
  const [boundaryLoadFailed, setBoundaryLoadFailed] = useState(false);

  function weatherName(code: number) {
    if (code === 0) return messages.map.weatherClear;
    if (code <= 3) return messages.map.weatherPartlyCloudy;
    if (code <= 48) return messages.map.weatherFog;
    if (code <= 67) return messages.map.weatherRain;
    if (code <= 82) return messages.map.weatherRainShowers;
    if (code <= 99) return messages.map.weatherThunderstorms;
    return messages.map.weatherCurrent;
  }

  useEffect(() => {
    let cancelled = false;
    loadUbayBarangayBoundaries()
      .then(collection => {
        if (!cancelled) setBoundaries(collection);
      })
      .catch(() => {
        if (!cancelled) setBoundaryLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      WEATHER_TIMEOUT_MS
    );

    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=10.0566&longitude=124.4707&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FManila',
      { signal: controller.signal }
    )
      .then(response => {
        if (!response.ok) throw new Error('Weather unavailable');
        return response.json();
      })
      .then(data => {
        if (cancelled) return;
        const time =
          typeof data?.current?.time === 'string' ? data.current.time : null;
        const parsedMs = parseManilaTimestamp(time);
        const isStale =
          parsedMs === null ? true : Date.now() - parsedMs > STALE_AFTER_MS;

        setWeather({
          temperature: data.current.temperature_2m,
          apparent: data.current.apparent_temperature,
          wind: data.current.wind_speed_10m,
          code: data.current.weather_code,
          time,
          isStale,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  return (
    <section className="civic-live" aria-labelledby="ubay-live-heading">
      <div className="civic-live-inner">
        <div className="map-panel">
          <figure className="municipality-map-figure">
            {boundaries && !boundaryLoadFailed ? (
              <BarangayBoundaryMap
                collection={boundaries}
                ariaLabel={messages.map.ariaLabel}
              />
            ) : (
              <div className="barangay-map-loading" role="status">
                {boundaryLoadFailed
                  ? messages.map.boundaryUnavailable
                  : messages.barangayDetail.mapLoading}
              </div>
            )}
            <figcaption className="municipality-map-caption">
              <p>
                {formatMessage(messages.barangayDetail.mapCaption, {
                  psgcQuarter:
                    UBAY_BARANGAY_BOUNDARY_DATASET.psgcQuarterLabel,
                  resolution: UBAY_BARANGAY_BOUNDARY_DATASET.resolutionLabel,
                })}
              </p>
              <p className="barangay-map-attribution">
                {messages.barangayDetail.mapAttributionBoundaries}{' '}
                <a
                  href={UBAY_BARANGAY_BOUNDARY_DATASET.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  philippines-json-maps
                </a>
                {' · '}
                <a
                  href="https://data.humdata.org/dataset/cod-ab-phl"
                  target="_blank"
                  rel="noreferrer"
                >
                  OCHA COD-AB
                </a>
                {' · '}
                {messages.barangayDetail.mapAttributionTiles}{' '}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                >
                  OpenStreetMap
                </a>
              </p>
            </figcaption>
          </figure>
        </div>

        <div className="weather-panel">
          <p className="section-kicker" id="ubay-live-heading">
            {messages.map.weatherKicker}
          </p>
          <div className="location-line">
            <MapPin aria-hidden />
            <span>{messages.common.ubayBohol}</span>
          </div>

          {failed ? (
            <p className="weather-state">{messages.map.unavailable}</p>
          ) : weather ? (
            <>
              <div className="weather-primary">
                <CloudSun aria-hidden />
                <strong>{Math.round(weather.temperature)}°</strong>
                <span>{weatherName(weather.code)}</span>
              </div>
              <div className="weather-details">
                <div>
                  <ThermometerSun aria-hidden />
                  <span>{messages.map.feelsLike}</span>
                  <strong>{Math.round(weather.apparent)}°</strong>
                </div>
                <div>
                  <Wind aria-hidden />
                  <span>{messages.map.wind}</span>
                  <strong>{Math.round(weather.wind)} km/h</strong>
                </div>
              </div>
              {(weather.time || weather.isStale) && (
                <p className="weather-updated">
                  {weather.time &&
                    formatMessage(messages.map.updatedAt, {
                      time: formatWeatherTime(weather.time),
                    })}
                  {weather.time && weather.isStale ? ' · ' : ''}
                  {weather.isStale ? messages.map.refreshHint : null}
                </p>
              )}
            </>
          ) : (
            <p className="weather-state">{messages.map.loadingWeather}</p>
          )}

          <p className="source-line">{messages.map.source}</p>
        </div>
      </div>
    </section>
  );
}
