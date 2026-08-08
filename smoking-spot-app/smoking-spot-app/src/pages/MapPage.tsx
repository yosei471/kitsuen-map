import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Link } from "react-router-dom";
import { getNearbySpots } from "../api/spotApi";
import { BottomNav } from "../components/BottomNav";
import { SpotCard } from "../components/SpotCard";
import { TagChip } from "../components/TagChip";
import {
  communityIcon,
  currentLocationIcon,
  officialIcon,
} from "../components/spotIcons";
import { useGeolocation } from "../hooks/useGeolocation";
import type { SmokingSpot } from "../types";

// 位置情報が取れない場合のフォールバック(大阪府富田林市付近)
const FALLBACK_CENTER: [number, number] = [34.5106, 135.5964];

type FilterKey = "all" | "community" | "official" | "ashtray";

function RecenterOnLoad({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1]]);
  return null;
}

export function MapPage() {
  const { latitude, longitude, loading, error } = useGeolocation();
  const [spots, setSpots] = useState<SmokingSpot[]>([]);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [loadingSpots, setLoadingSpots] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const center: [number, number] = useMemo(() => {
    if (latitude != null && longitude != null) return [latitude, longitude];
    return FALLBACK_CENTER;
  }, [latitude, longitude]);

  useEffect(() => {
    if (loading) return;
    setLoadingSpots(true);
    getNearbySpots(center[0], center[1], 5)
      .then((data) => {
        setSpots(data);
        setApiError(null);
      })
      .catch(() => setApiError("スポットの取得に失敗しました"))
      .finally(() => setLoadingSpots(false));
  }, [loading, center[0], center[1]]);

  const filteredSpots = spots.filter((spot) => {
    if (filter === "community") return !spot.isOfficial;
    if (filter === "official") return spot.isOfficial;
    if (filter === "ashtray") return spot.hasAshtray;
    return true;
  });

  return (
    <div className="app-shell">
      <div className="top-bar">
        <p className="top-bar__title">きつえんMAP</p>
        <p className="top-bar__subtitle">
          みんなの投稿でひろがる、喫煙所さがし
        </p>
      </div>

      <div className="screen">
        <div style={{ height: 260, margin: "14px 18px 0", borderRadius: 16, overflow: "hidden" }}>
          <MapContainer
            center={center}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <RecenterOnLoad center={center} />
            {latitude != null && longitude != null && (
              <Marker position={[latitude, longitude]} icon={currentLocationIcon}>
                <Popup>現在地</Popup>
              </Marker>
            )}
            {filteredSpots.map((spot) => (
              <Marker
                key={spot.id}
                position={[spot.latitude, spot.longitude]}
                icon={spot.isOfficial ? officialIcon : communityIcon}
              >
                <Popup>
                  <p style={{ margin: "0 0 4px", fontWeight: 500 }}>{spot.name}</p>
                  <Link to={`/spots/${spot.id}`}>詳細を見る</Link>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
        {error && (
          <p style={{ fontSize: 12, color: "var(--danger)", margin: "8px 18px 0" }}>
            {error}(表示中は仮の位置を使っています)
          </p>
        )}
        {apiError && (
          <p style={{ fontSize: 12, color: "var(--danger)", margin: "8px 18px 0" }}>
            {apiError}
          </p>
        )}

        <div style={{ display: "flex", gap: 8, padding: "14px 18px 6px", overflowX: "auto" }}>
          <TagChip label="すべて" active={filter === "all"} onClick={() => setFilter("all")} />
          <TagChip
            label="みんなの投稿"
            active={filter === "community"}
            onClick={() => setFilter("community")}
          />
          <TagChip label="公式" active={filter === "official"} onClick={() => setFilter("official")} />
          <TagChip
            label="灰皿あり"
            active={filter === "ashtray"}
            onClick={() => setFilter("ashtray")}
          />
        </div>

        <div style={{ padding: "8px 18px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
          {loadingSpots && (
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>読み込み中…</p>
          )}
          {!loadingSpots && filteredSpots.length === 0 && (
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
              近くにスポットがまだありません。最初の投稿者になりましょう。
            </p>
          )}
          {filteredSpots.map((spot) => (
            <SpotCard key={spot.id} spot={spot} />
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
