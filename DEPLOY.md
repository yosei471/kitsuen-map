# きつえんMAP デプロイ手順

フロントはCloudflare Pages、Node.js APIはRender、DBはNeon PostgreSQL、写真はCloudflare R2を使用します。

```text
Browser → Cloudflare Pages (React + TypeScript)
        → Render (Node.js 24 + Fastify)
             ├─ Neon PostgreSQL (Prisma)
             └─ Cloudflare R2 (photos)
```

## 事前準備

- GitHubリポジトリ
- Cloudflareアカウント（PagesとR2）
- Neonアカウント（PostgreSQL）
- Renderアカウント
- ローカル開発: Node.js 22以上、Docker Desktop

## 1. Neon PostgreSQL

Neon Consoleでプロジェクトを作成し、PostgreSQL接続URLを控えます。Renderの `DATABASE_URL` に設定します。Neonが表示するSSL必須の接続URLを使用してください。

## 2. Cloudflare R2

1. Cloudflare DashboardのR2で写真用bucketを作成します。
2. R2 API tokenを発行します。
3. Account ID、Access Key ID、Secret Access Key、bucket名を控えます。
4. 写真を公開配信する場合はR2 bucketにカスタムドメインを設定し、そのURLを控えます。

## 3. Render Node.js API

RenderでGitHubリポジトリからWeb Serviceを作成します。

| 項目 | 値 |
|---|---|
| Runtime | Node |
| Root Directory | `smoking-spot-backend-node` |
| Node version | 24 |
| Build Command | `npm ci --include=dev && npm run db:generate && npm run build` |
| Start Command | `npm run db:deploy && npm start` |
| Health Check Path | `/api/health` |

環境変数を設定します。

| キー | 値 |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | NeonのPostgreSQL接続URL |
| `CORS_ORIGINS` | Cloudflare PagesのOrigin（デプロイ前は仮に `http://localhost:5173`） |
| `R2_ACCOUNT_ID` | Cloudflare Account ID |
| `R2_ACCESS_KEY_ID` | R2 API tokenのAccess Key ID |
| `R2_SECRET_ACCESS_KEY` | R2 API tokenのSecret Access Key |
| `R2_BUCKET_NAME` | 作成したR2 bucket名 |
| `R2_PUBLIC_BASE_URL` | 写真の公開ベースURL |

`PORT` はRenderが設定するため、通常は手動設定不要です。デプロイ後、`https://<APIのURL>/api/health` が `{"status":"ok"}` を返すことを確認します。

### 既存Neon DBを引き継ぐ場合

このNode版の初回マイグレーションは空DB向けです。Java版が作成したテーブルがあるDBにそのまま適用しないでください。バックアップ後、実テーブルとPrismaスキーマの一致を確認し、既存DBをPrisma Migrateのベースラインとして登録してからデプロイします。既存データのある本番DBで `prisma migrate dev` や初回SQLを直接実行しないでください。

## 4. Cloudflare Pages

GitHubリポジトリを接続し、次のように設定します。

| 項目 | 値 |
|---|---|
| Framework preset | None |
| Root directory | `smoking-spot-app/smoking-spot-app` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `VITE_API_BASE=https://<APIのURL>` |

Pagesのデプロイ後、公開されたOrigin（例: `https://kitsuen-map.pages.dev`）を控えます。

## 5. CORS設定

Renderの `CORS_ORIGINS` を実際のPages Originに更新します。複数Originを許可する場合はカンマ区切りにします。

```text
https://kitsuen-map.pages.dev,http://localhost:5173
```

## ローカル開発

PowerShellでAPIを起動します。

```powershell
cd smoking-spot-backend-node
Copy-Item .env.example .env
npm install
docker compose up -d db
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

API: `http://localhost:8080`
ヘルスチェック: `http://localhost:8080/api/health`

別のターミナルでフロントを起動します。

```powershell
cd smoking-spot-app\smoking-spot-app
npm install
npm run dev
```

フロントの `VITE_API_BASE` の既定値は `http://localhost:8080` です。Node APIの詳しいコマンドは[smoking-spot-backend-node/README.md](./smoking-spot-backend-node/README.md)を参照してください。

## 動作確認

1. `/api/health` が `{"status":"ok"}` を返す。
2. フロントで富田林周辺の初期スポットが表示される。
3. スポット投稿、口コミ、いいね、編集、削除を試す。
4. 写真を追加し、アップロード後も表示されることを確認する。

## 注意事項

- Render、Neon、Cloudflareのプラン、無料枠、停止条件は変更されるため、利用時に各サービスで確認してください。
- 本番の写真はR2を利用し、Renderのローカルディスクには保存しません。
- 現在のAPIは投稿者名固定で認証がありません。公開運用で編集・削除を許可する前に、認証と所有者確認を設計してください。
- `DATABASE_URL`、R2キーなどの秘密情報をソースコードやGitに登録しないでください。
