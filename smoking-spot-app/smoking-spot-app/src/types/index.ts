export type SpotType = "outdoor" | "indoor";

export interface SmokingSpot {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  type: SpotType;
  hasAshtray: boolean;
  isOfficial: boolean;
  memo: string;
  photoUrl?: string;
  avgRating: number;
  reviewCount: number;
  likeCount: number;
  createdBy: string;
  createdAt: string;
  distanceKm?: number;
}

export interface Review {
  id: string;
  spotId: string;
  userName: string;
  comment: string;
  rating: number;
  createdAt: string;
}

export interface NewSpotInput {
  name: string;
  latitude: number;
  longitude: number;
  type: SpotType;
  hasAshtray: boolean;
  memo: string;
  photoUrl?: string;
}

export interface NewReviewInput {
  spotId: string;
  comment: string;
  rating: number;
}

export interface SpotUpdateInput {
  name: string;
  type: SpotType;
  hasAshtray: boolean;
  memo: string;
  photoUrl?: string;
}
