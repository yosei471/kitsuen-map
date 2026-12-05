# きつえんMAP Node.js API

Node.js / TypeScript / Fastifyで実装したREST APIです。既存ReactフロントエンドのAPI契約を引き継ぎ、PostgreSQLはPrisma経由で利用します。

## ローカル起動

必要なもの: Node.js 22以上、Docker Desktop。

PowerShellで実行します。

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

APIは `http://localhost:8080` で起動します。ヘルスチェックは `http://localhost:8080/api/health` です。ローカルDBは `localhost:54329` にあり、開発用写真は `uploads/` に保存されます。

フロントエンドは別のターミナルで起動します。

```powershell
cd smoking-spot-app\smoking-spot-app
npm install
npm run dev
```

フロントの `VITE_API_BASE` の既定値は `http://localhost:8080` です。

## よく使うコマンド

```powershell
npm test
npm run build
npm run db:studio
docker compose down
```

`docker compose down` はコンテナを停止します。DBデータの名前付きボリュームは保持されます。

## 本番

- Node.js 24 LTSをRender Web Serviceで実行します。
- `DATABASE_URL` にはNeon PostgreSQLの接続URLを設定します。
- Renderの起動前に `prisma migrate deploy` を実行します。
- 本番の写真保存にはCloudflare R2を使用します。必要な `R2_*` 環境変数がない場合は起動時にエラーにします。
- `CORS_ORIGINS` にCloudflare PagesのOriginを設定します。

## 既存PostgreSQLデータベースへの導入

このリポジトリの初回マイグレーションは空のDB向けです。既にJava版で作成・利用中のDBにそのまま `prisma migrate deploy` すると、テーブルが存在する場合に失敗します。

本番導入前にDBバックアップを取得し、実際のテーブル定義と `prisma/schema.prisma` の対応を検証してください。既存スキーマと一致することを確認してから、既存DBをPrisma Migrateのベースラインとして登録します。既存データに対して初回マイグレーションを直接適用しないでください。

##Prisma Studio起動方法

cd C:\WorkSpace\kitsuen-map\smoking-spot-backend-node
npm run db:studio