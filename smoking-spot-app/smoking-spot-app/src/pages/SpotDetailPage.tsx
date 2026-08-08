import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createReview,
  deleteSpot,
  getReviews,
  getSpotDetail,
  likeSpot,
  updateSpot,
} from "../api/spotApi";
import { ReviewList } from "../components/ReviewList";
import { PhotoPicker } from "../components/PhotoPicker";
import { ShareButton } from "../components/ShareButton";
import type { Review, SmokingSpot, SpotType } from "../types";
import { resolvePhotoUrl } from "../utils/photoUrl";

function canManageSpot(spot: SmokingSpot): boolean {
  return !spot.isOfficial && spot.createdBy === "あなた";
}

export function SpotDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [spot, setSpot] = useState<SmokingSpot | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState<SpotType>("outdoor");
  const [editHasAshtray, setEditHasAshtray] = useState(false);
  const [editMemo, setEditMemo] = useState("");
  const [editPhotoUrl, setEditPhotoUrl] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setLoadError(null);
    Promise.all([getSpotDetail(id), getReviews(id)])
      .then(([spotData, reviewData]) => {
        setSpot(spotData);
        setReviews(reviewData);
        if (spotData) {
          setEditName(spotData.name);
          setEditType(spotData.type);
          setEditHasAshtray(spotData.hasAshtray);
          setEditMemo(spotData.memo);
          setEditPhotoUrl(spotData.photoUrl);
        }
      })
      .catch(() => setLoadError("スポットの取得に失敗しました"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleLike = async () => {
    if (!spot || liked) return;
    setActionError(null);
    try {
      const count = await likeSpot(spot.id);
      setSpot({ ...spot, likeCount: count });
      setLiked(true);
    } catch {
      setActionError("いいねに失敗しました");
    }
  };

  const handleReviewSubmit = async (comment: string, rating: number) => {
    if (!spot) return;
    setActionError(null);
    try {
      const review = await createReview({ spotId: spot.id, comment, rating });
      setReviews((prev) => [review, ...prev]);
      const updated = await getSpotDetail(spot.id);
      if (updated) setSpot(updated);
    } catch {
      setActionError("口コミの投稿に失敗しました");
    }
  };

  const startEditing = () => {
    if (!spot) return;
    setEditName(spot.name);
    setEditType(spot.type);
    setEditHasAshtray(spot.hasAshtray);
    setEditMemo(spot.memo);
    setEditPhotoUrl(spot.photoUrl);
    setIsEditing(true);
    setActionError(null);
  };

  const handleSave = async () => {
    if (!spot || !editName.trim()) return;
    setSaving(true);
    setActionError(null);
    try {
      const updated = await updateSpot(spot.id, {
        name: editName.trim(),
        type: editType,
        hasAshtray: editHasAshtray,
        memo: editMemo.trim(),
        photoUrl: editPhotoUrl,
      });
      setSpot(updated);
      setIsEditing(false);
    } catch {
      setActionError("保存に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!spot) return;
    if (!window.confirm("このスポットを削除しますか？")) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteSpot(spot.id);
      navigate("/");
    } catch {
      setActionError("削除に失敗しました");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="app-shell">
        <div className="screen" style={{ padding: 18 }}>
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>読み込み中…</p>
        </div>
      </div>
    );
  }

  if (loadError || !spot) {
    return (
      <div className="app-shell">
        <div className="screen" style={{ padding: 18 }}>
          <p style={{ fontSize: 13, color: loadError ? "var(--danger)" : "var(--text-primary)" }}>
            {loadError ?? "スポットが見つかりませんでした。"}
          </p>
          <Link to="/" style={{ color: "var(--accent-strong)", fontSize: 13 }}>
            地図にもどる
          </Link>
        </div>
      </div>
    );
  }

  const shareUrl = `${window.location.origin}/spots/${spot.id}`;
  const manageable = canManageSpot(spot);
  const headerPhoto = resolvePhotoUrl(spot.photoUrl);

  return (
    <div className="app-shell">
      <div className="screen">
        <div
          style={{
            background: headerPhoto ? undefined : "var(--bg-accent-soft)",
            backgroundImage: headerPhoto ? `url(${headerPhoto})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
            height: headerPhoto ? 160 : 110,
            position: "relative",
            display: "flex",
            alignItems: "flex-end",
            padding: "12px 18px",
          }}
        >
          {headerPhoto && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(to bottom, rgba(0,0,0,0.15), rgba(0,0,0,0.35))",
              }}
            />
          )}
          <Link
            to="/"
            style={{
              position: "absolute",
              top: 12,
              left: 16,
              color: headerPhoto ? "#fff" : "var(--accent-text-on-soft)",
              fontSize: 13,
              textDecoration: "none",
              zIndex: 1,
            }}
          >
            ← 地図にもどる
          </Link>
          {typeof spot.distanceKm === "number" && (
            <span
              style={{
                background: "rgba(255,255,255,0.9)",
                color: "var(--accent-text-on-soft)",
                fontSize: 11,
                padding: "4px 10px",
                borderRadius: 20,
                fontWeight: 500,
                position: "relative",
                zIndex: 1,
              }}
            >
              {(spot.distanceKm * 1000).toFixed(0)}m
            </span>
          )}
        </div>

        <div style={{ padding: "16px 18px" }}>
          {isEditing ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 14 }}>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="スポットの名前"
                style={{
                  borderRadius: 12,
                  border: "1px solid var(--border-soft)",
                  padding: 12,
                  fontSize: 13,
                }}
              />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`pill-button${editType === "outdoor" ? " pill-button--active" : ""}`}
                  onClick={() => setEditType("outdoor")}
                >
                  屋外
                </button>
                <button
                  type="button"
                  className={`pill-button${editType === "indoor" ? " pill-button--active" : ""}`}
                  onClick={() => setEditType("indoor")}
                >
                  屋内
                </button>
                <button
                  type="button"
                  className={`pill-button${editHasAshtray ? " pill-button--active" : ""}`}
                  onClick={() => setEditHasAshtray((v) => !v)}
                >
                  灰皿あり
                </button>
              </div>
              <textarea
                value={editMemo}
                onChange={(e) => setEditMemo(e.target.value)}
                placeholder="ひとことメモ"
                style={{
                  borderRadius: 12,
                  border: "1px solid var(--border-soft)",
                  padding: 12,
                  fontSize: 13,
                  height: 70,
                  resize: "none",
                }}
              />
              <PhotoPicker
                value={editPhotoUrl}
                onChange={setEditPhotoUrl}
                disabled={saving}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setIsEditing(false)}
                  disabled={saving}
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  className="primary-button"
                  onClick={handleSave}
                  disabled={saving || !editName.trim()}
                >
                  {saving ? "保存中…" : "保存する"}
                </button>
              </div>
            </div>
          ) : (
            <>
              <p style={{ fontSize: 17, fontWeight: 500, margin: "0 0 4px" }}>{spot.name}</p>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "0 0 12px" }}>
                {spot.reviewCount > 0
                  ? `★${spot.avgRating.toFixed(1)}(${spot.reviewCount}件)`
                  : "口コミ募集中"}
                {" · "}
                {spot.type === "outdoor" ? "屋外" : "屋内"}
                {" · "}
                {spot.hasAshtray ? "灰皿あり" : "灰皿なし"}
                {spot.isOfficial ? " · 公式" : " · みんなの投稿"}
              </p>

              {spot.memo && (
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--text-primary)",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-soft)",
                    borderRadius: 12,
                    padding: 12,
                    margin: "0 0 14px",
                  }}
                >
                  {spot.memo}
                </p>
              )}
            </>
          )}

          {manageable && !isEditing && (
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              <button type="button" className="secondary-button" onClick={startEditing}>
                編集する
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={handleDelete}
                disabled={deleting}
                style={{ color: "var(--danger)" }}
              >
                {deleting ? "削除中…" : "削除する"}
              </button>
            </div>
          )}

          {!isEditing && (
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              <button
                type="button"
                className="primary-button"
                onClick={handleLike}
                disabled={liked}
              >
                {liked ? `いいね済み(${spot.likeCount})` : `いいね(${spot.likeCount})`}
              </button>
              <ShareButton title={spot.name} url={shareUrl} />
            </div>
          )}

          {actionError && (
            <p style={{ fontSize: 12, color: "var(--danger)", margin: "0 0 14px" }}>
              {actionError}
            </p>
          )}

          {!isEditing && (
            <div style={{ borderTop: "1px solid var(--border-soft)", paddingTop: 12 }}>
              <ReviewList reviews={reviews} onSubmit={handleReviewSubmit} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
