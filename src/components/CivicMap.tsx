import { useEffect, useState } from 'react';
import { CloudSun, MapPin, ThermometerSun, Wind } from 'lucide-react';
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const UBAY: [number, number] = [10.0566, 124.4707];

interface Weather {
  temperature: number;
  apparent: number;
  wind: number;
  code: number;
}

function weatherName(code: number) {
  if (code === 0) return 'Clear';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Fog';
  if (code <= 67) return 'Rain';
  if (code <= 82) return 'Rain showers';
  if (code <= 99) return 'Thunderstorms';
  return 'Current conditions';
}

export default function CivicMap() {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=10.0566&longitude=124.4707&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FManila',
      { signal: controller.signal }
    )
      .then(response => {
        if (!response.ok) throw new Error('Weather unavailable');
        return response.json();
      })
      .then(data =>
        setWeather({
          temperature: data.current.temperature_2m,
          apparent: data.current.apparent_temperature,
          wind: data.current.wind_speed_10m,
          code: data.current.weather_code,
        })
      )
      .catch(error => {
        if (error instanceof Error && error.name !== 'AbortError') setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="civic-live" aria-labelledby="ubay-live-heading">
      <div className="civic-live-inner">
        <div className="map-panel">
          <MapContainer
            center={UBAY}
            zoom={12}
            scrollWheelZoom={false}
            aria-label="Map of Ubay, Bohol"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <CircleMarker
              center={UBAY}
              radius={10}
              pathOptions={{
                color: '#12366f',
                fillColor: '#f4c64e',
                fillOpacity: 1,
                weight: 3,
              }}
            >
              <Popup>
                <strong>Ubay</strong>
                <br />
                Bohol, Philippines
              </Popup>
            </CircleMarker>
          </MapContainer>
        </div>

        <div className="weather-panel">
          <p className="section-kicker" id="ubay-live-heading">Ubay today</p>
          <div className="location-line">
            <MapPin aria-hidden />
            <span>Ubay, Bohol</span>
          </div>

          {failed ? (
            <p className="weather-state">Weather information is temporarily unavailable.</p>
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
                  <span>Feels like</span>
                  <strong>{Math.round(weather.apparent)}°</strong>
                </div>
                <div>
                  <Wind aria-hidden />
                  <span>Wind</span>
                  <strong>{Math.round(weather.wind)} km/h</strong>
                </div>
              </div>
            </>
          ) : (
            <p className="weather-state">Loading live conditions…</p>
          )}

          <p className="source-line">Map: OpenStreetMap · Weather: Open-Meteo</p>
        </div>
      </div>
    </section>
  );
}
