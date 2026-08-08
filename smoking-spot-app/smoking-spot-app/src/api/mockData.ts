import type { NewReviewInput, NewSpotInput, Review, SmokingSpot } from "../types";

// 大阪・富田林周辺を初期表示の中心にしたデモ用シードデータ。
// 実運用ではSpring Boot側のDBに置き換わる。
export const seedSpots: SmokingSpot[] = [
  {
    id: "spot-1",
    name: "駅裏の自販機横スポット",
    latitude: 34.5106,
    longitude: 135.5964,
    type: "outdoor",
    hasAshtray: true,
    isOfficial: false,
    memo: "夜は少し暗いので注意。灰皿は綺麗にされてます。",
    avgRating: 4.5,
    reviewCount: 18,
    likeCount: 42,
    createdBy: "たばこ好き@大阪",
    createdAt: "2026-06-12T10:00:00+09:00",
  },
  {
    id: "spot-2",
    name: "商店街裏の一服スポット",
    latitude: 34.5132,
    longitude: 135.5991,
    type: "outdoor",
    hasAshtray: false,
    isOfficial: false,
    memo: "灰皿なし、携帯灰皿推奨。人通り少なめ。",
    avgRating: 3.8,
    reviewCount: 15,
    likeCount: 20,
    createdBy: "みかん",
    createdAt: "2026-05-20T09:00:00+09:00",
  },
  {
    id: "spot-3",
    name: "市役所前 公式喫煙所",
    latitude: 34.5088,
    longitude: 135.5940,
    type: "outdoor",
    hasAshtray: true,
    isOfficial: true,
    memo: "屋根付きで雨の日も安心。",
    avgRating: 4.2,
    reviewCount: 32,
    likeCount: 55,
    createdBy: "運営",
    createdAt: "2026-01-10T09:00:00+09:00",
  },
];

export const seedReviews: Review[] = [
  {
    id: "review-1",
    spotId: "spot-1",
    userName: "たばこ好き@大阪",
    comment: "夜遅くまで空いてて助かる。灰皿もきれい。",
    rating: 5,
    createdAt: "2026-06-15T21:00:00+09:00",
  },
  {
    id: "review-2",
    spotId: "spot-1",
    userName: "みかん",
    comment: "雨の日は屋根がないので少し濡れます。",
    rating: 4,
    createdAt: "2026-06-01T08:00:00+09:00",
  },
];

let idCounter = seedSpots.length + 1;
let reviewIdCounter = seedReviews.length + 1;

export function nextSpotId(): string {
  return `spot-${idCounter++}`;
}

export function nextReviewId(): string {
  return `review-${reviewIdCounter++}`;
}

export function buildSpotFromInput(input: NewSpotInput): SmokingSpot {
  return {
    id: nextSpotId(),
    name: input.name,
    latitude: input.latitude,
    longitude: input.longitude,
    type: input.type,
    hasAshtray: input.hasAshtray,
    isOfficial: false,
    memo: input.memo,
    photoUrl: input.photoUrl,
    avgRating: 0,
    reviewCount: 0,
    likeCount: 0,
    createdBy: "あなた",
    createdAt: new Date().toISOString(),
  };
}

export function buildReviewFromInput(input: NewReviewInput): Review {
  return {
    id: nextReviewId(),
    spotId: input.spotId,
    userName: "あなた",
    comment: input.comment,
    rating: input.rating,
    createdAt: new Date().toISOString(),
  };
}
