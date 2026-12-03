import type { NewReviewInput, NewSpotInput, Review, SmokingSpot, SpotType, SpotUpdateInput } from "../types";

// ------------------------------------------------------------------
// REST API クライアント
//
//   getNearbySpots   -> GET  /api/spots?lat=&lng=&radius=
//   getSpotDetail    -> GET  /api/spots/{id}
//   getReviews       -> GET  /api/spots/{id}/reviews
//   createSpot       -> POST /api/spots
//   createReview     -> POST /api/spots/{id}/reviews
//   likeSpot         -> POST /api/spots/{id}/like
//   updateSpot       -> PUT  /api/spots/{id}
//   deleteSpot       -> DELETE /api/spots/{id}
//   uploadPhoto      -> POST /api/uploads/photo
// ------------------------------------------------------------------

const API_BASE = import.meta.env.VITE_API_BASE ?? `http://${window.location.hostname}:8080`;

interface ApiSpot {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  type: "OUTDOOR" | "INDOOR";
  hasAshtray: boolean;
  isOfficial?: boolean;
  official?: boolean;
  memo: string | null;
  photoUrl?: string | null;
  avgRating: number;
  reviewCount: number;
  likeCount: number;
  createdBy: string;
  createdAt: string;
  distanceKm?: number | null;
}

interface ApiReview {
  id: string;
  spotId: string;
  userName: string;
  comment: string;
  rating: number;
  createdAt: string;
}

function toSpotType(apiType: ApiSpot["type"]): SpotType {
  return apiType === "INDOOR" ? "indoor" : "outdoor";
}

function toApiSpotType(type: SpotType): "OUTDOOR" | "INDOOR" {
  return type === "indoor" ? "INDOOR" : "OUTDOOR";
}

function mapSpot(api: ApiSpot): SmokingSpot {
  return {
    id: api.id,
    name: api.name,
    latitude: api.latitude,
    longitude: api.longitude,
    type: toSpotType(api.type),
    hasAshtray: api.hasAshtray,
    isOfficial: api.isOfficial ?? api.official ?? false,
    memo: api.memo ?? "",
    photoUrl: api.photoUrl ?? undefined,
    avgRating: api.avgRating,
    reviewCount: api.reviewCount,
    likeCount: api.likeCount,
    createdBy: api.createdBy,
    createdAt: api.createdAt,
    distanceKm: api.distanceKm ?? undefined,
  };
}

function mapReview(api: ApiReview): Review {
  return {
    id: api.id,
    spotId: api.spotId,
    userName: api.userName,
    comment: api.comment,
    rating: api.rating,
    createdAt: api.createdAt,
  };
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export async function getNearbySpots(
  lat: number,
  lng: number,
  radiusKm = 5
): Promise<SmokingSpot[]> {
  const data = await apiFetch<ApiSpot[]>(
    `/api/spots?lat=${lat}&lng=${lng}&radius=${radiusKm}`
  );
  return data.map(mapSpot);
}

export async function getSpotDetail(id: string): Promise<SmokingSpot | null> {
  try {
    const data = await apiFetch<ApiSpot>(`/api/spots/${id}`);
    return mapSpot(data);
  } catch {
    return null;
  }
}

export async function getReviews(spotId: string): Promise<Review[]> {
  const data = await apiFetch<ApiReview[]>(`/api/spots/${spotId}/reviews`);
  return data.map(mapReview);
}

export async function createSpot(input: NewSpotInput): Promise<SmokingSpot> {
  const data = await apiFetch<ApiSpot>("/api/spots", {
    method: "POST",
    body: JSON.stringify({
      name: input.name,
      latitude: input.latitude,
      longitude: input.longitude,
      type: toApiSpotType(input.type),
      hasAshtray: input.hasAshtray,
      memo: input.memo,
      photoUrl: input.photoUrl,
    }),
  });
  return mapSpot(data);
}

export async function createReview(input: NewReviewInput): Promise<Review> {
  const data = await apiFetch<ApiReview>(`/api/spots/${input.spotId}/reviews`, {
    method: "POST",
    body: JSON.stringify({
      comment: input.comment,
      rating: input.rating,
    }),
  });
  return mapReview(data);
}

export async function likeSpot(id: string): Promise<number> {
  const data = await apiFetch<{ likeCount: number }>(`/api/spots/${id}/like`, {
    method: "POST",
  });
  return data.likeCount;
}

export async function updateSpot(id: string, input: SpotUpdateInput): Promise<SmokingSpot> {
  const data = await apiFetch<ApiSpot>(`/api/spots/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      name: input.name,
      type: toApiSpotType(input.type),
      hasAshtray: input.hasAshtray,
      memo: input.memo,
      photoUrl: input.photoUrl ?? null,
    }),
  });
  return mapSpot(data);
}

export async function deleteSpot(id: string): Promise<void> {
  await apiFetch<void>(`/api/spots/${id}`, { method: "DELETE" });
}

export async function uploadPhoto(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/uploads/photo`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.status}`);
  }

  const data = (await res.json()) as { photoUrl: string };
  return data.photoUrl;
}
