# きつえんMAP 旧Spring Bootバックエンド

> Node.js版への移行中に比較・ロールバック用として保持している旧実装です。新規開発とローカル実行には、リポジトリ直下の `smoking-spot-backend-node` を使用してください。

Spring Boot 3 / Java 17 で作った「きつえんMAP」のREST APIです。
フロントエンド(`smoking-spot-app`)の `src/api/spotApi.ts` にある各関数と1対1で対応しています。

## 起動方法

```bash
mvn spring-boot:run
```

デフォルトではH2インメモリDBを使うので、追加のセットアップなしに `http://localhost:8080` で立ち上がります。
起動時に `DataSeeder` がフロントのモックデータと同じ内容(大阪府富田林市周辺のスポット3件・口コミ2件)を自動投入します。

H2の管理コンソール: `http://localhost:8080/h2-console`(JDBC URL: `jdbc:h2:mem:smokingspot`)

## 本番用(PostgreSQL)

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

環境変数 `DB_USERNAME` / `DB_PASSWORD` でDB接続情報を指定できます(未設定時は `smokingspot` / `smokingspot`)。
`ddl-auto: validate` にしているため、本番運用時はFlywayなどでスキーマを管理することを想定しています(未導入)。

## APIエンドポイント

| メソッド | パス | 概要 |
|---|---|---|
| GET | `/api/spots?lat=&lng=&radius=` | 現在地周辺のスポットを距離順で取得(radiusのデフォルトは5km) |
| GET | `/api/spots/{id}` | スポット詳細取得 |
| POST | `/api/spots` | 新規投稿 |
| PUT | `/api/spots/{id}` | 編集 |
| DELETE | `/api/spots/{id}` | 削除 |
| GET | `/api/spots/{id}/reviews` | 口コミ一覧取得 |
| POST | `/api/spots/{id}/reviews` | 口コミ投稿(投稿するとスポットの平均評価・件数も自動更新) |
| POST | `/api/spots/{id}/like` | いいね(件数をインクリメントして返す) |

### 投稿リクエスト例

```json
POST /api/spots
{
  "name": "駅裏の自販機横スポット",
  "latitude": 34.5106,
  "longitude": 135.5964,
  "type": "OUTDOOR",
  "hasAshtray": true,
  "memo": "夜は少し暗いので注意"
}
```

### バリデーションエラー時のレスポンス例

```json
{
  "timestamp": "2026-08-08T12:00:00Z",
  "status": 400,
  "message": "入力内容を確認してください",
  "fieldErrors": {
    "name": "スポットの名前を入力してください"
  }
}
```

## フロントエンドとの接続

`smoking-spot-app` 側の `src/api/spotApi.ts` は現状モック実装です。接続する際は、各関数を以下のように `fetch` へ差し替えてください(`API_BASE` は `http://localhost:8080` を想定)。

```ts
export async function getNearbySpots(lat: number, lng: number, radiusKm = 5) {
  const res = await fetch(`${API_BASE}/api/spots?lat=${lat}&lng=${lng}&radius=${radiusKm}`);
  if (!res.ok) throw new Error("スポットの取得に失敗しました");
  return res.json();
}
```

CORSは `http://localhost:5173`(Viteのデフォルトポート)からのアクセスを許可済みです(`config/CorsConfig.java`)。

## 未実装・次のステップ

- 認証(現状は投稿者名を "あなた" 固定にしている簡易実装)
- 写真アップロード(`photoUrl` は文字列を受け取るのみで、画像保存先は未実装)
- 不適切投稿の通報機能
- スポットが増えた場合のPostGIS等による地理空間インデックス導入
