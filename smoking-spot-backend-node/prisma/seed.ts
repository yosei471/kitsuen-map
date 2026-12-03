import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL must be configured");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

async function seed() {
  if ((await prisma.smokingSpot.count()) > 0) {
    return;
  }

  const spot1 = await prisma.smokingSpot.create({
    data: {
      id: "spot-1",
      name: "駅裏の自販機横スポット",
      latitude: 34.5106,
      longitude: 135.5964,
      type: "OUTDOOR",
      hasAshtray: true,
      official: false,
      memo: "夜は少し暗いので注意。灰皿は綺麗にされてます。",
      avgRating: 4.5,
      reviewCount: 2,
      likeCount: 42,
      createdBy: "たばこ好き@大阪",
      createdAt: new Date("2026-06-12T01:00:00.000Z"),
      updatedAt: new Date("2026-06-12T01:00:00.000Z"),
    },
  });

  await prisma.smokingSpot.createMany({
    data: [
      {
        id: "spot-2",
        name: "商店街裏の一服スポット",
        latitude: 34.5132,
        longitude: 135.5991,
        type: "OUTDOOR",
        hasAshtray: false,
        official: false,
        memo: "灰皿なし、携帯灰皿推奨。人通り少なめ。",
        avgRating: 3.8,
        reviewCount: 0,
        likeCount: 20,
        createdBy: "みかん",
        createdAt: new Date("2026-05-20T00:00:00.000Z"),
        updatedAt: new Date("2026-05-20T00:00:00.000Z"),
      },
      {
        id: "spot-3",
        name: "市役所前 公式喫煙所",
        latitude: 34.5088,
        longitude: 135.594,
        type: "OUTDOOR",
        hasAshtray: true,
        official: true,
        memo: "屋根付きで雨の日も安心。",
        avgRating: 4.2,
        reviewCount: 0,
        likeCount: 55,
        createdBy: "運営",
        createdAt: new Date("2026-01-10T00:00:00.000Z"),
        updatedAt: new Date("2026-01-10T00:00:00.000Z"),
      },
    ],
  });

  await prisma.review.createMany({
    data: [
      {
        id: "review-1",
        spotId: spot1.id,
        userName: "たばこ好き@大阪",
        comment: "夜遅くまで空いてて助かる。灰皿もきれい。",
        rating: 5,
        createdAt: new Date("2026-06-15T12:00:00.000Z"),
      },
      {
        id: "review-2",
        spotId: spot1.id,
        userName: "みかん",
        comment: "雨の日は屋根がないので少し濡れます。",
        rating: 4,
        createdAt: new Date("2026-06-01T23:00:00.000Z"),
      },
    ],
  });
}

seed()
  .catch((error: unknown) => {
    console.error("Failed to seed development data", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
