# きつえんMAP バックエンド置き換え 基本設計

## 1. 目的と方針

既存のSpring Boot / JavaバックエンドをNode.js / TypeScriptに置き換える。
フロントエンド、PostgreSQL、ホスティングサービスは原則維持し、変更範囲をバックエンド中心に限定する。

### 基本方針

- 既存のReact / TypeScriptフロントエンドを維持する。
- 既存のREST APIのパス・HTTPメソッド・JSON形式を原則維持する。
- Neon PostgreSQLの既存データを引き継ぐ。
- DBスキーマの変更はPrismaマイグレーションで管理する。
- 写真はRenderのローカルディスクではなくCloudflare R2に保存する。
- Java版はNode版の切り替えが完了するまで残し、段階的に移行する。

## 2. システム構成

```text
利用者のブラウザ
   ├─ 画面表示・操作
   │    ↓
   │  Cloudflare Pages
   │  React + TypeScript + Vite
   │
   └─ APIリクエスト（HTTPS）
        ↓
      Render Web Service
      Node.js 24 LTS + TypeScript + Fastify
        ├─ PrismaでDB操作 ─────→ Neon PostgreSQL
        └─ 写真の保存 ─────────→ Cloudflare R2
```

ブラウザからDBへ直接接続しない。データの読み書きはすべてバックエンドAPI経由とする。
写真データはR2に保存し、DBには写真URLまたはオブジェクトキーを保存する。

## 3. 技術構成

| 層 | 技術 | 責務 |
|---|---|---|
| フロントエンド | React + TypeScript + Vite | 地図、スポット、口コミなどの画面 |
| フロント配信 | Cloudflare Pages | フロントエンドのビルド成果物を配信 |
| バックエンド | Node.js 24 LTS + TypeScript + Fastify | REST API、入力検証、業務処理 |
| DBアクセス | Prisma | 型安全なDB操作、スキーマとマイグレーション管理 |
| データベース | Neon PostgreSQL | スポット、口コミなどの永続データ |
| 写真ストレージ | Cloudflare R2 | 写真の永続保存 |
| APIホスティング | Render Web Service | Node.jsバックエンドの実行 |

入力検証にはFastifyのJSON Schemaを使用する。APIは機能ごとにルート、サービス、DBアクセスを分けたモジュラーモノリスとして構成する。

## 4. API設計

既存フロントエンドとの互換性を優先し、以下のAPI契約を引き継ぐ。

| メソッド | パス | 用途 |
|---|---|---|
| GET | `/api/health` | ヘルスチェック |
| GET | `/api/spots?lat=&lng=&radius=` | 指定位置から半径内のスポットを距離順で取得 |
| GET | `/api/spots/{id}` | スポット詳細 |
| POST | `/api/spots` | スポット投稿 |
| PUT | `/api/spots/{id}` | スポット編集 |
| DELETE | `/api/spots/{id}` | スポット削除 |
| GET | `/api/spots/{id}/reviews` | 口コミ一覧 |
| POST | `/api/spots/{id}/reviews` | 口コミ投稿 |
| POST | `/api/spots/{id}/like` | いいね |
| POST | `/api/uploads/photo` | 写真アップロード |

### 互換性要件

- スポットと口コミのJSONフィールド名を維持する。
- スポット種別は `OUTDOOR` / `INDOOR` を維持する。
- 入力エラーは400、対象データがない場合は404を返す。
- 作成時は201、削除成功時は204を返す。
- 近隣検索の距離はkm単位とし、半径のデフォルトを5kmとする。
- 写真アップロードは既存と同じmultipart形式を受け付け、`photoUrl`を返す。

## 5. データ設計と移行

既存のNeon PostgreSQLを継続利用する。スポットと口コミの既存テーブル・データを確認し、Prismaスキーマを実DBに合わせる。ID形式、スポット種別、評価・口コミ件数、作成日時など、既存の値を保つ。

### 移行上の要件

1. 本番DBのバックアップを取得する。
2. 現在のテーブル名・列名・制約を確認する。
3. 既存スキーマに対応するPrismaモデルを定義する。
4. Prismaマイグレーションを作成し、ステージング相当環境で適用確認する。
5. 本番用のサンプルデータ自動投入を行わない。サンプルデータは開発環境に限定する。
6. Node版が本番データを正しく読み書きできることを確認してから切り替える。

## 6. 写真アップロード

Renderのローカルファイルは永続保存先として扱わない。Node APIでmultipartリクエストを受け付け、R2へ保存する。成功後に返す写真URLをスポットの `photoUrl` としてDBに保存する。

この方式では既存のアップロードAPI契約を維持できる。将来的にアップロード量が増えた場合は、署名付きURLを使ってブラウザからR2へ直接アップロードする方式を検討する。

## 7. デプロイと環境設定

### Cloudflare Pages

- 既存のReact / Viteアプリをデプロイする。
- `VITE_API_BASE` にRender上のNode API URLを設定する。
- API側CORSには本番フロントエンドのOriginを許可する。

### Render

- Node.jsバックエンドをWeb Serviceとして実行する。
- ビルド時に依存関係をインストールし、TypeScriptをビルドする。
- 起動時にビルド済みJavaScriptを実行する。
- Neon、R2、CORSなどの秘密情報・環境設定はRenderの環境変数で管理する。
- `/api/health` をヘルスチェック先にする。

### 環境変数の案

| 変数 | 用途 |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL接続URL |
| `PORT` | Renderが指定するHTTPポート |
| `CORS_ORIGINS` | 許可するフロントエンドOrigin |
| `R2_ACCOUNT_ID` | Cloudflareアカウント識別子 |
| `R2_ACCESS_KEY_ID` | R2アクセスキー |
| `R2_SECRET_ACCESS_KEY` | R2シークレット |
| `R2_BUCKET_NAME` | 写真保存先バケット |
| `R2_PUBLIC_BASE_URL` | 写真配信用の公開ベースURL |

実際の変数名は実装時に確定する。秘密情報はソースコードやGitに登録せず、ローカルでは `.env`、本番ではRenderの環境設定を使用する。

## 8. 移行手順

1. Node.jsバックエンドをJava版と並行して追加する。
2. API契約、DB接続、マイグレーション、R2アップロードを実装する。
3. APIの単体・結合テストと、フロントからの動作確認を行う。
4. RenderにNode版をJava版とは別のURLでデプロイする。
5. テスト完了後、Cloudflare Pagesの `VITE_API_BASE` をNode版URLに切り替える。
6. 本番稼働を確認し、問題がなければJava版を停止・削除する。
7. README、デプロイ手順、環境変数一覧をNode版に更新する。

切り替え中は同じDBにJava版とNode版の両方が接続する可能性があるため、DBスキーマの互換性を保ち、切り替え時にどちらのAPIを利用しているか明確にする。

## 9. 運用前に決める事項

- **認証と投稿者の識別**: 現状は投稿者名が「あなた」固定で、認証がない。公開運用で編集・削除を許可する場合、本人確認の方法と権限ルールを決める。
- **写真の公開範囲**: R2の写真を公開URLで配信するか、署名付きURLにするかを決める。
- **近隣検索の性能**: 現行方式はスポット全件を取得して距離計算する。件数が増えた場合はDB側の地理検索を検討する。
- **無料プランの制限**: Render、Neon、Cloudflareの現在のプラン・容量・停止条件をデプロイ時に確認する。

## 10. 関連する既存実装

- フロントのAPIクライアント: `smoking-spot-app/smoking-spot-app/src/api/spotApi.ts`
- JavaのスポットAPI: `smoking-spot-backend/smoking-spot-backend/src/main/java/com/smokingspot/api/controller/SmokingSpotController.java`
- Javaの口コミAPI: `smoking-spot-backend/smoking-spot-backend/src/main/java/com/smokingspot/api/controller/ReviewController.java`
- JavaのDB設定: `smoking-spot-backend/smoking-spot-backend/src/main/resources/application.yml`
- 現行デプロイ手順: `DEPLOY.md`
