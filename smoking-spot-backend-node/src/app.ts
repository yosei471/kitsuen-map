import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import Fastify, { FastifyError } from "fastify";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";
import { config } from "./config.js";
import { ApiError } from "./errors.js";
import { registerReviewRoutes } from "./routes/reviewRoutes.js";
import { registerSpotRoutes } from "./routes/spotRoutes.js";
import { ReviewService } from "./services/reviewService.js";
import { SpotService } from "./services/spotService.js";
import { PhotoStorage } from "./storage/photoStorage.js";

const allowedPhotoTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function validationFieldName(error: { instancePath?: string; params?: Record<string, unknown> }): string {
  const missing = error.params?.missingProperty;
  if (typeof missing === "string") {
    return missing;
  }
  const name = error.instancePath?.split("/").filter(Boolean).pop();
  return name || "request";
}

function validationMessage(field: string, message: string): string {
  if (field === "name") {
    return "スポットの名前を入力してください";
  }
  if (field === "latitude") return "緯度を取得できませんでした";
  if (field === "longitude") return "経度を取得できませんでした";
  if (field === "type") return "屋外/屋内を選択してください";
  if (field === "comment") return "コメントを入力してください";
  if (field === "rating") return "評価は1〜5で入力してください";
  return "入力内容を確認してください";
}

export async function buildApp(
  prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: config.databaseUrl }) }),
) {
  await prisma.$connect();
  const app = Fastify({
    logger: true,
    bodyLimit: 5 * 1024 * 1024 + 128 * 1024,
  });
  const photos = new PhotoStorage();
  const spots = new SpotService(prisma);
  const reviews = new ReviewService(prisma);

  await app.register(cors, {
    origin: config.corsOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  });
  await app.register(multipart, {
    limits: { files: 1, fileSize: 5 * 1024 * 1024 },
  });

  if (process.env.NODE_ENV !== "production") {
    await mkdir(config.uploadDir, { recursive: true });
    app.get<{ Params: { filename: string } }>("/uploads/:filename", async (request, reply) => {
      const { filename } = request.params;
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp|gif)$/i.test(filename)) {
        throw new ApiError(404, "画像が見つかりません");
      }

      try {
        const content = await readFile(path.join(config.uploadDir, filename));
        const contentType = filename.endsWith(".png")
          ? "image/png"
          : filename.endsWith(".webp")
            ? "image/webp"
            : filename.endsWith(".gif")
              ? "image/gif"
              : "image/jpeg";
        return reply.type(contentType).header("Cache-Control", "public, max-age=86400").send(content);
      } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ENOENT") {
          throw new ApiError(404, "画像が見つかりません");
        }
        throw error;
      }
    });
  }

  app.setErrorHandler((error: FastifyError | ApiError, request, reply) => {
    if (error instanceof ApiError) {
      return reply.code(error.statusCode).send({
        timestamp: new Date().toISOString(),
        status: error.statusCode,
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      });
    }

    if (error.validation) {
      const fieldErrors: Record<string, string> = {};
      for (const validation of error.validation) {
        const field = validationFieldName(validation);
        fieldErrors[field] = validationMessage(field, validation.message ?? "");
      }
      return reply.code(400).send({
        timestamp: new Date().toISOString(),
        status: 400,
        message: "入力内容を確認してください",
        fieldErrors,
      });
    }

    const statusCode = error.statusCode === 413 ? 413 : 500;
    if (statusCode === 500) {
      request.log.error({ err: error }, "Request failed");
    }
    return reply.code(statusCode).send({
      timestamp: new Date().toISOString(),
      status: statusCode,
      message: statusCode === 413 ? "画像は5MB以下にしてください" : "サーバーでエラーが発生しました",
    });
  });

  app.get("/api/health", async () => ({ status: "ok" }));
  await registerSpotRoutes(app, spots);
  await registerReviewRoutes(app, reviews);

  app.post("/api/uploads/photo", async (request, reply) => {
    const file = await request.file();
    if (!file || file.file.truncated) {
      throw new ApiError(400, "画像ファイルを選択してください");
    }
    if (!allowedPhotoTypes.has(file.mimetype)) {
      throw new ApiError(400, "JPEG / PNG / WebP / GIF の画像のみアップロードできます");
    }

    const buffer = await file.toBuffer();
    const photoUrl = await photos.store(file.mimetype, buffer);
    return reply.code(201).send({ photoUrl });
  });

  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  return app;
}
