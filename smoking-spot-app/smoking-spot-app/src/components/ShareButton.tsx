import { useState } from "react";

interface ShareButtonProps {
  title: string;
  url: string;
}

export function ShareButton({ title, url }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `${title} をきつえんMAPで見つけました`, url });
      } catch {
        // ユーザーがキャンセルした場合は何もしない
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // クリップボード操作が使えない環境は無視
    }
  };

  return (
    <button type="button" className="secondary-button" onClick={handleShare}>
      {copied ? "リンクをコピーしました" : "共有する"}
    </button>
  );
}
