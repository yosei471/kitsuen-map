import { useEffect, useRef, useState } from "react";
import { uploadPhoto } from "../api/spotApi";
import { resolvePhotoUrl } from "../utils/photoUrl";

interface PhotoPickerProps {
  value?: string;
  onChange: (photoUrl: string | undefined) => void;
  disabled?: boolean;
}

export function PhotoPicker({ value, onChange, disabled }: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const displayUrl = previewUrl ?? (value ? resolvePhotoUrl(value) : undefined);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploading(true);
    setError(null);

    try {
      const photoUrl = await uploadPhoto(file);
      URL.revokeObjectURL(localPreview);
      setPreviewUrl(null);
      onChange(photoUrl);
    } catch {
      setError("写真のアップロードに失敗しました");
      onChange(undefined);
      URL.revokeObjectURL(localPreview);
      setPreviewUrl(null);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError(null);
    onChange(undefined);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      {displayUrl ? (
        <div
          className="card"
          style={{
            overflow: "hidden",
            borderRadius: 12,
            position: "relative",
          }}
        >
          <img
            src={displayUrl}
            alt="スポットの写真"
            style={{ width: "100%", height: 140, objectFit: "cover", display: "block" }}
          />
          {uploading && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(255,255,255,0.7)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                color: "var(--text-secondary)",
              }}
            >
              アップロード中…
            </div>
          )}
          {!uploading && !disabled && (
            <button
              type="button"
              onClick={handleRemove}
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                background: "rgba(255,255,255,0.9)",
                border: "1px solid var(--border-soft)",
                borderRadius: 20,
                padding: "4px 10px",
                fontSize: 11,
                color: "var(--text-secondary)",
              }}
            >
              削除
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          className="secondary-button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? "アップロード中…" : "📷 写真を追加"}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
      {error && (
        <p style={{ fontSize: 12, color: "var(--danger)", margin: "6px 0 0" }}>{error}</p>
      )}
    </div>
  );
}
