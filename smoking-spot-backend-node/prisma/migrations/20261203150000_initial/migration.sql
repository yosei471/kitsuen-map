CREATE TABLE "smoking_spot" (
    "id" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "type" VARCHAR(255) NOT NULL,
    "has_ashtray" BOOLEAN NOT NULL,
    "official" BOOLEAN NOT NULL,
    "memo" VARCHAR(500),
    "photo_url" VARCHAR(255),
    "avg_rating" DOUBLE PRECISION NOT NULL,
    "review_count" INTEGER NOT NULL,
    "like_count" INTEGER NOT NULL,
    "created_by" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "smoking_spot_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "review" (
    "id" VARCHAR(255) NOT NULL,
    "spot_id" VARCHAR(255) NOT NULL,
    "user_name" VARCHAR(255) NOT NULL,
    "comment" VARCHAR(500) NOT NULL,
    "rating" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "review_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "review_spot_id_created_at_idx" ON "review"("spot_id", "created_at");

ALTER TABLE "review"
ADD CONSTRAINT "review_spot_id_fkey"
FOREIGN KEY ("spot_id") REFERENCES "smoking_spot"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
