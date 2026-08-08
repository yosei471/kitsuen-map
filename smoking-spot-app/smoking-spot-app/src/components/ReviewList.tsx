import { useState } from "react";
import type { Review } from "../types";

interface ReviewListProps {
  reviews: Review[];
  onSubmit: (comment: string, rating: number) => Promise<void>;
}

function initial(name: string): string {
  return name.trim().charAt(0) || "?";
}

export function ReviewList({ reviews, onSubmit }: ReviewListProps) {
  const [isWriting, setIsWriting] = useState(false);
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit(comment.trim(), rating);
      setComment("");
      setRating(5);
      setIsWriting(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {reviews.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
            まだ口コミがありません。最初の投稿者になりましょう。
          </p>
        )}
        {reviews.map((review) => (
          <div key={review.id} style={{ display: "flex", gap: 10 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "var(--bg-accent-soft)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 500,
                color: "var(--accent-strong)",
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              {initial(review.userName)}
            </div>
            <div>
              <p style={{ fontSize: 12, margin: "0 0 3px", color: "var(--text-primary)" }}>
                {review.userName}{" "}
                <span style={{ color: "var(--accent-strong)" }}>
                  {"★".repeat(review.rating)}
                </span>
              </p>
              <p style={{ fontSize: 12, margin: 0, color: "var(--text-secondary)" }}>
                {review.comment}
              </p>
            </div>
          </div>
        ))}
      </div>

      {isWriting ? (
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", gap: 4 }} role="radiogroup" aria-label="評価">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n}つ星`}
                aria-pressed={rating === n}
                onClick={() => setRating(n)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 18,
                  color: n <= rating ? "var(--accent-strong)" : "var(--border-soft)",
                  padding: 0,
                }}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="この場所の様子を教えてください"
            style={{
              borderRadius: 12,
              border: "1px solid var(--border-soft)",
              padding: 12,
              fontSize: 13,
              height: 60,
              resize: "none",
            }}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setIsWriting(false)}
            >
              キャンセル
            </button>
            <button
              type="button"
              className="primary-button"
              disabled={submitting || !comment.trim()}
              onClick={handleSubmit}
            >
              {submitting ? "送信中…" : "投稿する"}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsWriting(true)}
          style={{
            width: "100%",
            marginTop: 12,
            background: "none",
            border: "none",
            color: "var(--accent-strong)",
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          + コメントを書く
        </button>
      )}
    </div>
  );
}
