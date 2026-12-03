# きつえんMAP(フロントエンド)

React + TypeScript + Leaflet(OpenStreetMap)で作った、口コミ投稿型の喫煙所検索アプリの画面です。
公式・非公式問わず、ユーザーの投稿でスポットが増えていく想定です。

## セットアップ

```bash
npm install
npm run dev
```

`http://localhost:5173` で起動します。ブラウザで位置情報の利用を許可してください。

## 画面構成

- `/`        地図画面(現在地周辺のマップ+一覧、フィルタ)
- `/post`    投稿画面(現在地自動取得、タグ、ひとことメモ)
- `/spots/:id` 詳細画面(口コミ一覧・投稿、いいね、共有)

## 口コミで広がる仕組み

- 投稿は「位置情報の自動取得+名前」だけで完了できる最小構成
- 詳細画面の「いいね」「共有」でSNS的な広がりを作る(`ShareButton`はWeb Share API→非対応時はURLコピーにフォールバック)
- 灰皿の有無・屋内外などのタグでフィルタでき、公式アプリが拾わない非公式スポットも見つけやすくしている

## バックエンド接続について

`src/api/spotApi.ts` はNode.js / TypeScript APIへ `fetch` で接続します。APIのURLは `VITE_API_BASE` で設定し、未設定時は `http://localhost:8080` を使用します。

ローカルでAPIと画面を起動する手順は、リポジトリ直下の `DEPLOY.md` と `smoking-spot-backend-node/README.md` を参照してください。

同じWi-Fiにつないだスマートフォンから試す場合は `http://<PCのIPアドレス>:5173` を開きます。開発サーバーはLANからアクセスできる設定です。位置情報の投稿機能はブラウザーがHTTPSを要求する場合があります。

| 関数 | エンドポイント |
|---|---|
| `getNearbySpots` | `GET /api/spots?lat=&lng=&radius=` |
| `getSpotDetail` | `GET /api/spots/{id}` |
| `getReviews` | `GET /api/spots/{id}/reviews` |
| `createSpot` | `POST /api/spots` |
| `createReview` | `POST /api/spots/{id}/reviews` |
| `likeSpot` | `POST /api/spots/{id}/like` |
| `updateSpot` | `PUT /api/spots/{id}` |
| `deleteSpot` | `DELETE /api/spots/{id}` |
| `uploadPhoto` | `POST /api/uploads/photo` |

## 未実装・次のステップ

- 不適切投稿の通報機能
- 投稿者の識別と認証
