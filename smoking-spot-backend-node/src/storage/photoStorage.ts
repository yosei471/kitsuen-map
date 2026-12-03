import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";

const extensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export class PhotoStorage {
  private readonly s3?: S3Client;

  constructor() {
    if (process.env.NODE_ENV === "production") {
      this.s3 = new S3Client({
        region: "auto",
        endpoint: `https://${config.r2.accountId}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: config.r2.accessKeyId,
          secretAccessKey: config.r2.secretAccessKey,
        },
      });
    }
  }

  async store(contentType: string, buffer: Buffer): Promise<string> {
    const extension = extensions[contentType];
    if (!extension) {
      throw new Error("Unsupported photo content type");
    }

    const filename = `${randomUUID()}${extension}`;

    if (this.s3) {
      const key = `photos/${filename}`;
      await this.s3.send(
        new PutObjectCommand({
          Bucket: config.r2.bucketName,
          Key: key,
          Body: buffer,
          ContentType: contentType,
        }),
      );
      return `${config.r2.publicBaseUrl}/${key}`;
    }

    await mkdir(config.uploadDir, { recursive: true });
    await writeFile(path.join(config.uploadDir, filename), buffer, { flag: "wx" });
    return `/uploads/${filename}`;
  }
}
