import { FastifyInstance } from "fastify";
import { SpotService } from "../services/spotService.js";

const spotCreateBodySchema = {
  type: "object",
  additionalProperties: false,
  required: ["name", "latitude", "longitude", "type", "hasAshtray"],
  properties: {
    name: { type: "string", minLength: 1, maxLength: 255, pattern: "\\S" },
    latitude: { type: "number", minimum: -90, maximum: 90 },
    longitude: { type: "number", minimum: -180, maximum: 180 },
    type: { type: "string", enum: ["OUTDOOR", "INDOOR"] },
    hasAshtray: { type: "boolean" },
    memo: { type: ["string", "null"], maxLength: 500 },
    photoUrl: { type: ["string", "null"], maxLength: 255 },
  },
} as const;

const spotUpdateBodySchema = {
  type: "object",
  additionalProperties: false,
  required: ["name", "type", "hasAshtray"],
  properties: {
    name: { type: "string", minLength: 1, maxLength: 255 },
    type: { type: "string", enum: ["OUTDOOR", "INDOOR"] },
    hasAshtray: { type: "boolean" },
    memo: { type: ["string", "null"], maxLength: 500 },
    photoUrl: { type: ["string", "null"], maxLength: 255 },
  },
} as const;

const idParamsSchema = {
  type: "object",
  required: ["id"],
  properties: { id: { type: "string", minLength: 1 } },
} as const;

interface NearbyQuery {
  lat: number;
  lng: number;
  radius?: number;
}

interface SpotParams {
  id: string;
}

interface CreateSpotBody {
  name: string;
  latitude: number;
  longitude: number;
  type: "OUTDOOR" | "INDOOR";
  hasAshtray: boolean;
  memo?: string | null;
  photoUrl?: string | null;
}

interface UpdateSpotBody {
  name: string;
  type: "OUTDOOR" | "INDOOR";
  hasAshtray: boolean;
  memo?: string | null;
  photoUrl?: string | null;
}

export async function registerSpotRoutes(
  app: FastifyInstance,
  spots: SpotService,
): Promise<void> {
  app.get<{ Querystring: NearbyQuery }>(
    "/api/spots",
    {
      schema: {
        querystring: {
          type: "object",
          required: ["lat", "lng"],
          additionalProperties: false,
          properties: {
            lat: { type: "number", minimum: -90, maximum: 90 },
            lng: { type: "number", minimum: -180, maximum: 180 },
            radius: { type: "number", minimum: 0, default: 5 },
          },
        },
      },
    },
    async (request) => {
      const { lat, lng, radius = 5 } = request.query;
      return spots.findNearby(lat, lng, radius);
    },
  );

  app.get<{ Params: SpotParams }>(
    "/api/spots/:id",
    { schema: { params: idParamsSchema } },
    async (request) => spots.findById(request.params.id),
  );

  app.post<{ Body: CreateSpotBody }>(
    "/api/spots",
    { schema: { body: spotCreateBodySchema } },
    async (request, reply) => {
      const spot = await spots.create(request.body);
      return reply.code(201).send(spot);
    },
  );

  app.put<{ Params: SpotParams; Body: UpdateSpotBody }>(
    "/api/spots/:id",
    { schema: { params: idParamsSchema, body: spotUpdateBodySchema } },
    async (request) => spots.update(request.params.id, request.body),
  );

  app.delete<{ Params: SpotParams }>(
    "/api/spots/:id",
    { schema: { params: idParamsSchema } },
    async (request, reply) => {
      await spots.delete(request.params.id);
      return reply.code(204).send();
    },
  );

  app.post<{ Params: SpotParams }>(
    "/api/spots/:id/like",
    { schema: { params: idParamsSchema } },
    async (request) => ({ likeCount: await spots.like(request.params.id) }),
  );
}
