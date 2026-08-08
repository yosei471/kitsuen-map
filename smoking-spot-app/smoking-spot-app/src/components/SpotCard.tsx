import { Link } from "react-router-dom";
import type { SmokingSpot } from "../types";
import { formatDistance } from "../utils/geo";

interface SpotCardProps {
  spot: SmokingSpot;
}

export function SpotCard({ spot }: SpotCardProps) {
  return (
    <Link
      to={`/spots/${spot.id}`}
      className="card"
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        padding: 14,
        textDecoration: "none",
        color: "inherit",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: "var(--bg-accent-soft)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          fontSize: 20,
        }}
        aria-hidden="true"
      >
        {spot.isOfficial ? "🏢" : "🚬"}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontSize: 14,
            fontWeight: 500,
            margin: "0 0 3px",
            color: "var(--text-primary)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {spot.name}
        </p>
        <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: 0 }}>
          {spot.reviewCount > 0
            ? `★${spot.avgRating.toFixed(1)}(${spot.reviewCount}件)`
            : "口コミ募集中"}
          {" · "}
          {spot.isOfficial ? "公式" : "みんなの投稿"}
          {typeof spot.distanceKm === "number" && (
            <> {" · "}{formatDistance(spot.distanceKm)}</>
          )}
        </p>
      </div>
    </Link>
  );
}
