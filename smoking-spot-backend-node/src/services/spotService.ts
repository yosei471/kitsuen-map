import { randomUUID } from "node:crypto";
import { distanceKm } from "../geo.js";
import { ApiError } from "../errors.js";
import type { PrismaClient, SmokingSpot } from "../generated/prisma/client.js";

export interface SpotInput {
  name: string;
  latitude: number;
  longitude: number;
  type: "OUTDOOR" | "INDOOR";
  hasAshtray: boolean;
  memo?: string | null;
  photoUrl?: string | null;
}

export interface SpotUpdateInput {
  name: string;
  type: "OUTDOOR" | "INDOOR";
  hasAshtray: boolean;
  memo?: string | null;
  photoUrl?: string | null;
}

export interface SpotResponse {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  type: string;
  hasAshtray: boolean;
  isOfficial: boolean;
  memo: string | null;
  photoUrl: string | null;
  avgRating: number;
  reviewCount: number;
  likeCount: number;
  createdBy: string;
  createdAt: Date;
  distanceKm: number | null;
}

function toResponse(spot: SmokingSpot, distance: number | null): SpotResponse {
  return {
    id: spot.id,
    name: spot.name,
    latitude: spot.latitude,
    longitude: spot.longitude,
    type: spot.type,
    hasAshtray: spot.hasAshtray,
    isOfficial: spot.official,
    memo: spot.memo,
    photoUrl: spot.photoUrl,
    avgRating: spot.avgRating,
    reviewCount: spot.reviewCount,
    likeCount: spot.likeCount,
    createdBy: spot.createdBy,
    createdAt: spot.createdAt,
    distanceKm: distance,
  };
}

export class SpotService {
  constructor(private readonly prisma: PrismaClient) {}

  async findNearby(lat: number, lng: number, radiusKm: number): Promise<SpotResponse[]> {
    const spots = await this.prisma.smokingSpot.findMany();
    return spots
      .map((spot) => ({
        spot,
        distance: distanceKm(lat, lng, spot.latitude, spot.longitude),
      }))
      .filter(({ distance }) => distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance)
      .map(({ spot, distance }) => toResponse(spot, distance));
  }

  async findById(id: string): Promise<SpotResponse> {
    const spot = await this.prisma.smokingSpot.findUnique({ where: { id } });
    if (!spot) {
      throw new ApiError(404, `スポットが見つかりません: ${id}`);
    }
    return toResponse(spot, null);
  }

  async create(input: SpotInput): Promise<SpotResponse> {
    const now = new Date();
    const spot = await this.prisma.smokingSpot.create({
      data: {
        id: randomUUID(),
        name: input.name.trim(),
        latitude: input.latitude,
        longitude: input.longitude,
        type: input.type,
        hasAshtray: input.hasAshtray,
        official: false,
        memo: input.memo?.trim() || null,
        photoUrl: input.photoUrl ?? null,
        avgRating: 0,
        reviewCount: 0,
        likeCount: 0,
        createdBy: "あなた",
        createdAt: now,
        updatedAt: now,
      },
    });
    return toResponse(spot, null);
  }

  async update(id: string, input: SpotUpdateInput): Promise<SpotResponse> {
    await this.requireSpot(id);
    const spot = await this.prisma.smokingSpot.update({
      where: { id },
      data: {
        name: input.name.trim(),
        type: input.type,
        hasAshtray: input.hasAshtray,
        memo: input.memo?.trim() || null,
        photoUrl: input.photoUrl ?? null,
        updatedAt: new Date(),
      },
    });
    return toResponse(spot, null);
  }

  async delete(id: string): Promise<void> {
    await this.requireSpot(id);
    await this.prisma.$transaction([
      this.prisma.review.deleteMany({ where: { spotId: id } }),
      this.prisma.smokingSpot.delete({ where: { id } }),
    ]);
  }

  async like(id: string): Promise<number> {
    try {
      const spot = await this.prisma.smokingSpot.update({
        where: { id },
        data: { likeCount: { increment: 1 } },
        select: { likeCount: true },
      });
      return spot.likeCount;
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "P2025") {
        throw new ApiError(404, `スポットが見つかりません: ${id}`);
      }
      throw error;
    }
  }

  async requireSpot(id: string): Promise<SmokingSpot> {
    const spot = await this.prisma.smokingSpot.findUnique({ where: { id } });
    if (!spot) {
      throw new ApiError(404, `スポットが見つかりません: ${id}`);
    }
    return spot;
  }
}
