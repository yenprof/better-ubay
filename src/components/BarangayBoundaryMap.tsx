import { useEffect } from 'react';
import L from 'leaflet';
import {
  GeoJSON,
  MapContainer,
  ScaleControl,
  TileLayer,
  useMap,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  normalizePsgcCode,
  type UbayBarangayBoundaryCollection,
  type UbayBarangayBoundaryFeature,
} from '../domain/barangayBoundaries';

const UBAY_CENTER: [number, number] = [10.0566, 124.4707];
const SELECTED_FILL = '#f2a93b';
const SELECTED_STROKE = '#09264f';
const NEIGHBOR_FILL = '#d9e4ec';
const NEIGHBOR_STROKE = '#5d7389';
const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · Boundaries: <a href="https://github.com/faeldon/philippines-json-maps">NAMRIA/PSA via OCHA COD-AB</a>';

function FitToBoundary({
  collection,
  feature,
}: {
  collection: UbayBarangayBoundaryCollection;
  feature?: UbayBarangayBoundaryFeature;
}) {
  const map = useMap();

  useEffect(() => {
    const bounds = L.geoJSON(feature ?? collection).getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 15 });
    }
  }, [collection, feature, map]);

  return null;
}

function MapAccessibility({ ariaLabel }: { ariaLabel: string }) {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    container.setAttribute('role', 'region');
    container.setAttribute('aria-label', ariaLabel);
  }, [ariaLabel, map]);

  return null;
}

function readFeatureIdentity(
  feature: unknown
): { psgcCode: string; name: string } | null {
  if (
    typeof feature !== 'object' ||
    feature === null ||
    !('properties' in feature)
  ) {
    return null;
  }
  const properties = feature.properties;
  if (
    typeof properties !== 'object' ||
    properties === null ||
    Array.isArray(properties) ||
    !('adm4_psgc' in properties)
  ) {
    return null;
  }
  const rawPsgc = properties.adm4_psgc;
  if (typeof rawPsgc !== 'string' && typeof rawPsgc !== 'number') {
    return null;
  }
  let psgcCode: string;
  try {
    psgcCode = normalizePsgcCode(rawPsgc);
  } catch {
    return null;
  }
  const rawName = 'adm4_en' in properties ? properties.adm4_en : null;
  return {
    psgcCode,
    name: typeof rawName === 'string' ? rawName : '',
  };
}

export default function BarangayBoundaryMap({
  collection,
  selectedFeature,
  ariaLabel,
}: {
  collection: UbayBarangayBoundaryCollection;
  selectedFeature?: UbayBarangayBoundaryFeature;
  ariaLabel: string;
}) {
  const selectedPsgcCode = selectedFeature?.properties.adm4_psgc;

  return (
    <MapContainer
      className="barangay-map-canvas"
      center={UBAY_CENTER}
      zoom={11}
      minZoom={9}
      maxZoom={17}
      scrollWheelZoom={false}
    >
      <TileLayer attribution={TILE_ATTRIBUTION} url={TILE_URL} />
      <GeoJSON
        key={selectedPsgcCode ?? 'overview'}
        data={collection}
        style={feature => {
          const isSelected =
            selectedPsgcCode !== undefined &&
            readFeatureIdentity(feature)?.psgcCode === selectedPsgcCode;
          return {
            color: isSelected ? SELECTED_STROKE : NEIGHBOR_STROKE,
            weight: isSelected ? 3 : 1,
            opacity: 1,
            fillColor: isSelected ? SELECTED_FILL : NEIGHBOR_FILL,
            fillOpacity: isSelected ? 0.55 : 0.18,
          };
        }}
        onEachFeature={(feature, layer) => {
          const identity = readFeatureIdentity(feature);
          if (!identity) return;
          const selected = identity.psgcCode === selectedPsgcCode;
          if (identity.name) {
            layer.bindTooltip(identity.name, {
              sticky: true,
              direction: 'top',
              className: 'barangay-map-tooltip',
            });
          }
          if (layer instanceof L.Path) {
            layer.on('add', () => {
              const element = layer.getElement();
              if (element) {
                element.setAttribute(
                  'data-barangay-psgc',
                  identity.psgcCode
                );
                element.setAttribute('data-selected', String(selected));
              }
              if (selected) layer.bringToFront();
            });
          }
        }}
      />
      <FitToBoundary collection={collection} feature={selectedFeature} />
      <ScaleControl position="bottomleft" imperial={false} />
      <MapAccessibility ariaLabel={ariaLabel} />
    </MapContainer>
  );
}
