import path from "node:path";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL must be configured");
}

function requiredInProduction(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`${name} must be configured in production`);
  }
  return value ?? "";
}

export const config = {
  port: Number(process.env.PORT ?? 8080),
  databaseUrl,
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  uploadDir: path.resolve(process.env.UPLOAD_DIR ?? "uploads"),
  r2: {
    accountId: requiredInProduction("R2_ACCOUNT_ID"),
    accessKeyId: requiredInProduction("R2_ACCESS_KEY_ID"),
    secretAccessKey: requiredInProduction("R2_SECRET_ACCESS_KEY"),
    bucketName: requiredInProduction("R2_BUCKET_NAME"),
    publicBaseUrl: requiredInProduction("R2_PUBLIC_BASE_URL").replace(/\/+$/, ""),
  },
};
