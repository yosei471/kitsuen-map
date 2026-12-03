import { randomUUID } from "node:crypto";
import { ApiError } from "../errors.js";
import type { PrismaClient, Review } from "../generated/prisma/client.js";
import { SpotService } from "./spotService.js";

export interface ReviewInput {
  comment: string;
  rating: number;
}

export interface ReviewResponse {
  id: string;
  spotId: string;
  userName: string;
  comment: string;
  rating: number;
  createdAt: Date;
}

function toResponse(review: Review): ReviewResponse {
  return {
    id: review.id,
    spotId: review.spotId,
    userName: review.userName,
    comment: review.comment,
    rating: review.rating,
    createdAt: review.createdAt,
  };
}

export class ReviewService {
  private readonly spots: SpotService;

  constructor(private readonly prisma: PrismaClient) {
    this.spots = new SpotService(prisma);
  }

  async findBySpot(spotId: string): Promise<ReviewResponse[]> {
    await this.spots.requireSpot(spotId);
    const reviews = await this.prisma.review.findMany({
      where: { spotId },
      orderBy: { createdAt: "desc" },
    });
    return reviews.map(toResponse);
  }

  async create(spotId: string, input: ReviewInput): Promise<ReviewResponse> {
    return this.prisma.$transaction(async (transaction) => {
      const spot = await transaction.smokingSpot.findUnique({ where: { id: spotId } });
      if (!spot) {
        throw new ApiError(404, `スポットが見つかりません: ${spotId}`);
      }

      const review = await transaction.review.create({
        data: {
          id: randomUUID(),
          spotId,
          userName: "あなた",
          comment: input.comment.trim(),
          rating: input.rating,
          createdAt: new Date(),
        },
      });

      await transaction.$executeRaw`
        UPDATE smoking_spot
        SET avg_rating = ROUND(((avg_rating * review_count + ${input.rating}) / (review_count + 1))::numeric, 1)::double precision,
            review_count = review_count + 1,
            updated_at = NOW()
        WHERE id = ${spotId}
      `;

      return toResponse(review);
    });
  }
}
