import { FastifyInstance } from "fastify";
import { ReviewService } from "../services/reviewService.js";

const spotParamsSchema = {
  type: "object",
  required: ["spotId"],
  properties: { spotId: { type: "string", minLength: 1 } },
} as const;

const reviewBodySchema = {
  type: "object",
  additionalProperties: false,
  required: ["comment", "rating"],
  properties: {
    comment: { type: "string", minLength: 1, maxLength: 500, pattern: "\\S" },
    rating: { type: "integer", minimum: 1, maximum: 5 },
  },
} as const;

interface SpotParams {
  spotId: string;
}

interface ReviewBody {
  comment: string;
  rating: number;
}

export async function registerReviewRoutes(
  app: FastifyInstance,
  reviews: ReviewService,
): Promise<void> {
  app.get<{ Params: SpotParams }>(
    "/api/spots/:spotId/reviews",
    { schema: { params: spotParamsSchema } },
    async (request) => reviews.findBySpot(request.params.spotId),
  );

  app.post<{ Params: SpotParams; Body: ReviewBody }>(
    "/api/spots/:spotId/reviews",
    { schema: { params: spotParamsSchema, body: reviewBodySchema } },
    async (request, reply) => {
      const review = await reviews.create(request.params.spotId, request.body);
      return reply.code(201).send(review);
    },
  );
}
