'use client';

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, ZoomControl, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

export interface PointCarte {
  id: string;
  nom: string;
  lat: number;
  lng: number;
  couleur: string;
  /** Nombre de produits en vente, affiché dans la pastille. */
  produits: number;
}

interface Props {
  points: PointCarte[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  position: { lat: number; lng: number } | null;
  /** Incrémenté pour demander un recadrage sur tous les points. */
  recadrer: number;
}

const CENTRE_VALLEE: [number, number] = [16.3, -15.7];

const SVG_BOUTIQUE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/></svg>';

function epingle(couleur: string, selectionnee: boolean, produits: number) {
  const t = selectionnee ? 52 : 40;
  const html = `
    <div style="position:relative;width:${t}px;height:${t}px;transform:translateY(-${t / 2}px)">
      <div style="width:${t}px;height:${t}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${couleur};border:3px solid #fff;box-shadow:0 8px 16px rgba(7,46,64,${selectionnee ? 0.55 : 0.32});display:flex;align-items:center;justify-content:center">
        <div style="transform:rotate(45deg);display:flex">${SVG_BOUTIQUE}</div>
      </div>
      ${produits > 0 ? `<span style="position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#f2a516;color:#3a1405;font:700 11px/20px system-ui;text-align:center;border:2px solid #fff">${produits}</span>` : ''}
    </div>`;
  return L.divIcon({ html, className: 'walo-pin', iconSize: [t, t], iconAnchor: [t / 2, t] });
}

const iconesPins = new Map<string, L.DivIcon>();
function iconeEnCache(couleur: string, sel: boolean, produits: number) {
  const cle = `${couleur}-${sel}-${produits}`;
  let i = iconesPins.get(cle);
  if (!i) {
    i = epingle(couleur, sel, produits);
    iconesPins.set(cle, i);
  }
  return i;
}

const ICONE_MOI = L.divIcon({ html: '<div class="walo-user-dot"><span></span></div>', className: 'walo-user', iconSize: [22, 22], iconAnchor: [11, 11] });

function Pilote({ points, selectedId, position, recadrer }: Omit<Props, 'onSelect'>) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    // Le conteneur peut encore avoir une taille nulle au premier rendu : on recalcule avant de cadrer
    const cadrer = () => {
      map.invalidateSize();
      map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [70, 70], maxZoom: 12, animate: false });
    };
    cadrer();
    const t = window.setTimeout(cadrer, 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points.length, recadrer, map]);

  useEffect(() => {
    const sel = points.find((p) => p.id === selectedId);
    if (sel) map.flyTo([sel.lat, sel.lng], Math.max(map.getZoom(), 12), { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, map]);

  useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], 11, { duration: 0.8 });
  }, [position, map]);

  return null;
}

export default function MapOSM({ points, selectedId, onSelect, position, recadrer }: Props) {
  const icone = (p: PointCarte, sel: boolean) => iconeEnCache(p.couleur, sel, p.produits);

  return (
    <MapContainer center={CENTRE_VALLEE} zoom={9} zoomControl={false} scrollWheelZoom className="w-full h-full z-0" style={{ background: '#e9efe3' }}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
      <ZoomControl position="bottomright" />
      <Pilote points={points} selectedId={selectedId} position={position} recadrer={recadrer} />
      {position && <Marker position={[position.lat, position.lng]} icon={ICONE_MOI} interactive={false} />}
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={icone(p, p.id === selectedId)} zIndexOffset={p.id === selectedId ? 1000 : 0} eventHandlers={{ click: () => onSelect(p.id) }} keyboard title={p.nom} />
      ))}
    </MapContainer>
  );
}
