# きつえんMAP 無料デプロイ手順

Cloudflare Pages（フロント）+ Render（API）+ Neon（DB）で **月0円** 公開する手順です。

## 構成

```
https://xxxx.pages.dev  →  Cloudflare Pages（フロント）
         ↓ API
https://xxxx.onrender.com  →  Render（Spring Boot）
         ↓
Neon PostgreSQL（DB）
```

## 事前準備

- [GitHub](https://github.com/) アカウント
- [Neon](https://neon.tech/) アカウント（無料・クレカ不要）
- [Render](https://render.com/) アカウント（無料枠・クレカ登録あり）
- [Cloudflare](https://dash.cloudflare.com/) アカウント（無料）

---

## Step 1: GitHub にコードを push

```powershell
cd "C:\WorkSpace\smoking spot app"
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/あなたのユーザー名/kitsuen-map.git
git push -u origin main
```

> リポジトリは GitHub 上で先に作成しておいてください（Public 推奨・無料）。

---

## Step 2: Neon で PostgreSQL を作成

1. [Neon Console](https://console.neon.tech/) にログイン
2. **New Project** を作成（リージョンは `Singapore` または `Tokyo` が近い）
3. ダッシュボードの **Connection details** を開く
4. 次の4つをメモする:
   - Host（例: `ep-xxxx.ap-southeast-1.aws.neon.tech`）
   - Database（例: `neondb`）
   - User
   - Password

**JDBC URL の形式（Render に設定する値）:**

```
jdbc:postgresql://ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

---

## Step 3: Render で API をデプロイ

1. [Render Dashboard](https://dashboard.render.com/) → **New +** → **Blueprint**
2. GitHub リポジトリを連携して選択
3. Render が `smoking-spot-backend/smoking-spot-backend/render.yaml` を検出する
4. **Root Directory** を `smoking-spot-backend/smoking-spot-backend` に設定（自動の場合もあり）
5. 環境変数を入力:

| キー | 値 |
|---|---|
| `SPRING_DATASOURCE_URL` | Neon の JDBC URL（上記） |
| `SPRING_DATASOURCE_USERNAME` | Neon のユーザー名 |
| `SPRING_DATASOURCE_PASSWORD` | Neon のパスワード |
| `APP_CORS_ALLOWED_ORIGINS` | いったん `http://localhost:5173`（後で Cloudflare URL に更新） |

6. **Apply** でデプロイ開始（初回ビルドは5〜10分かかります）
7. 完了後、URL をメモ（例: `https://kitsuen-map-api.onrender.com`）
8. 動作確認: ブラウザで `https://kitsuen-map-api.onrender.com/api/health` → `{"status":"ok"}`

> **無料プランの注意:** 15分アクセスがないとスリープします。最初のアクセスは30秒ほどかかることがあります。

---

## Step 4: Cloudflare Pages でフロントをデプロイ

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create**
2. **Pages** → **Connect to Git** → GitHub リポジトリを選択
3. ビルド設定:

| 項目 | 値 |
|---|---|
| Framework preset | None |
| Root directory | `smoking-spot-app/smoking-spot-app` |
| Build command | `npm run build` |
| Build output directory | `dist` |

4. **Environment variables** を追加:

| キー | 値 |
|---|---|
| `VITE_API_BASE` | `https://kitsuen-map-api.onrender.com`（Step 3 の Render URL） |

5. **Save and Deploy**
6. 完了後 URL をメモ（例: `https://kitsuen-map.pages.dev`）

---

## Step 5: CORS を本番 URL に更新

1. Render ダッシュボード → サービス → **Environment**
2. `APP_CORS_ALLOWED_ORIGINS` を更新:

```
https://kitsuen-map.pages.dev,http://localhost:5173
```

（実際の Cloudflare Pages の URL に置き換える）

3. **Save Changes** → 自動で再デプロイ

---

## Step 6: 動作確認

1. Cloudflare Pages の URL を開く
2. 位置情報を許可
3. 地図にスポットが表示される
4. 投稿・口コミ・いいねが動く

---

## ローカル開発（変更後も同じ）

```powershell
# バックエンド（H2・従来どおり）
cd smoking-spot-backend\smoking-spot-backend
mvn spring-boot:run

# フロント
cd smoking-spot-app\smoking-spot-app
npm run dev
```

---

## 既知の制限（無料プラン）

| 項目 | 内容 |
|---|---|
| API スリープ | 15分無操作で停止 → 次回アクセスが遅い |
| 写真 | Render のディスクは一時的。再デプロイで消えることがある |
| Neon 容量 | 無料枠 0.5GB（個人利用なら十分） |

写真を本番でも確実に残したい場合は、将来 Cloudflare R2（無料枠あり）への移行を検討してください。

---

## うまくいかないとき

| 症状 | 確認すること |
|---|---|
| 地図は出るがスポットが取れない | `VITE_API_BASE` が正しいか、Render が起動しているか |
| CORS エラー | `APP_CORS_ALLOWED_ORIGINS` に Cloudflare の URL が入っているか |
| API が 500 | Render の Logs で DB 接続エラーを確認（JDBC URL・パスワード） |
| 詳細ページが 404 | `public/_redirects` がビルドに含まれているか |

---

## 更新のしかた

コードを変更して GitHub に push すると、Cloudflare Pages と Render が自動で再デプロイされます（連携設定済みの場合）。

```powershell
git add .
git commit -m "update"
git push
```
