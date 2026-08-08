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

現時点では `src/api/spotApi.ts` の中に簡易的なモックデータ(`src/api/mockData.ts`)を持たせて、
画面単体で動作確認できるようにしています。

Spring Boot側のAPIが用意でき次第、`spotApi.ts` の各関数の中身を以下のエンドポイントへの `fetch` 呼び出しに差し替えるだけで接続できるように設計しています。

| 関数 | エンドポイント |
|---|---|
| `getNearbySpots` | `GET /api/spots?lat=&lng=&radius=` |
| `getSpotDetail` | `GET /api/spots/{id}` |
| `getReviews` | `GET /api/spots/{id}/reviews` |
| `createSpot` | `POST /api/spots` |
| `createReview` | `POST /api/spots/{id}/reviews` |
| `likeSpot` | `POST /api/spots/{id}/like` |

## 未実装・次のステップ

- 写真アップロード(現状は`photoUrl`のフィールドのみ用意)
- 投稿者本人による編集・削除(CRUD残り)
- 不適切投稿の通報機能
- Spring Boot側の実装(Entity / Controller / Service)
