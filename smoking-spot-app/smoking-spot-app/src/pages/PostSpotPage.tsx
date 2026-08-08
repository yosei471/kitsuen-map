import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createSpot } from "../api/spotApi";
import { BottomNav } from "../components/BottomNav";
import { PhotoPicker } from "../components/PhotoPicker";
import { useGeolocation } from "../hooks/useGeolocation";
import type { SpotType } from "../types";

export function PostSpotPage() {
  const navigate = useNavigate();
  const { latitude, longitude, loading, error } = useGeolocation();
  const [name, setName] = useState("");
  const [type, setType] = useState<SpotType>("outdoor");
  const [hasAshtray, setHasAshtray] = useState(false);
  const [memo, setMemo] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const canSubmit = name.trim().length > 0 && latitude != null && longitude != null;

  const handleSubmit = async () => {
    if (!canSubmit || latitude == null || longitude == null) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const spot = await createSpot({
        name: name.trim(),
        latitude,
        longitude,
        type,
        hasAshtray,
        memo: memo.trim(),
        photoUrl,
      });
      navigate(`/spots/${spot.id}`);
    } catch {
      setSubmitError("投稿に失敗しました");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="top-bar">
        <p className="top-bar__title">スポットを投稿</p>
        <p className="top-bar__subtitle">見つけた場所を、次の誰かのために</p>
      </div>

      <div className="screen" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
        <div
          className="card"
          style={{ padding: 12, display: "flex", alignItems: "center", gap: 10 }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "var(--bg-accent-soft)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontSize: 18,
            }}
            aria-hidden="true"
          >
            📍
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>
              {loading
                ? "現在地を取得中…"
                : error
                ? "位置情報を取得できませんでした"
                : "現在地から自動取得しました"}
            </p>
            {!loading && latitude != null && longitude != null && (
              <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "2px 0 0" }}>
                {latitude.toFixed(4)}, {longitude.toFixed(4)}
              </p>
            )}
          </div>
        </div>

        <PhotoPicker value={photoUrl} onChange={setPhotoUrl} disabled={submitting} />

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="スポットの名前(例:駅裏の自販機横)"
          style={{ borderRadius: 12, border: "1px solid var(--border-soft)", padding: 12, fontSize: 13 }}
        />

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className={`pill-button${type === "outdoor" ? " pill-button--active" : ""}`}
            onClick={() => setType("outdoor")}
          >
            屋外
          </button>
          <button
            type="button"
            className={`pill-button${type === "indoor" ? " pill-button--active" : ""}`}
            onClick={() => setType("indoor")}
          >
            屋内
          </button>
          <button
            type="button"
            className={`pill-button${hasAshtray ? " pill-button--active" : ""}`}
            onClick={() => setHasAshtray((v) => !v)}
          >
            灰皿あり
          </button>
        </div>

        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="ひとことメモ(例:夜は少し暗いので注意)"
          style={{
            borderRadius: 12,
            border: "1px solid var(--border-soft)",
            padding: 12,
            fontSize: 13,
            height: 70,
            resize: "none",
          }}
        />

        <button
          type="button"
          className="primary-button"
          disabled={!canSubmit || submitting}
          onClick={handleSubmit}
        >
          {submitting ? "投稿中…" : "投稿する"}
        </button>
        {submitError && (
          <p style={{ fontSize: 12, color: "var(--danger)", margin: 0, textAlign: "center" }}>
            {submitError}
          </p>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
