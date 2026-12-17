import L from 'leaflet';
import { Circle, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../lib/format';
import { Listing } from '../lib/types';

const userIcon = L.divIcon({ className: '', html: '<div class="lm-user-pin"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });
function Recenter({ center }: { center: [number, number] }) { const map = useMap(); useEffect(() => { map.setView(center); }, [center, map]); return null; }

export default function ListingsMap({ items, origin, radius }: { items: Listing[]; origin: { lat: number; lng: number } | null; radius: number }) {
  const navigate = useNavigate();
  const center: [number, number] = origin ? [origin.lat, origin.lng] : [51.2333, 51.3667];
  return <MapContainer center={center} zoom={radius ? Math.max(9, 14 - Math.log2(radius)) : 6} className="h-[65vh] min-h-[400px] w-full rounded-3xl" scrollWheelZoom>
    <Recenter center={center} />
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {origin && <Marker position={center} icon={userIcon} />}
    {origin && radius > 0 && <Circle center={center} radius={radius * 1000} pathOptions={{ color: '#477c91', fillColor: '#92c5de', fillOpacity: 0.18 }} />}
    {items.map((listing) => listing.latitude !== undefined && listing.longitude !== undefined && <Marker key={listing.id} position={[listing.latitude, listing.longitude]} eventHandlers={{ click: () => navigate(`/listing/${listing.id}`) }} icon={L.divIcon({ className: '', html: `<div class="lm-price-pin">${formatPrice(listing.priceKzt)}</div>`, iconAnchor: [36, 16] })} />)}
  </MapContainer>;
}
