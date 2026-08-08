package com.smokingspot.api.config;

import com.smokingspot.api.entity.Review;
import com.smokingspot.api.entity.SmokingSpot;
import com.smokingspot.api.entity.SpotType;
import com.smokingspot.api.repository.ReviewRepository;
import com.smokingspot.api.repository.SmokingSpotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final SmokingSpotRepository spotRepository;
    private final ReviewRepository reviewRepository;

    @Override
    public void run(String... args) {
        if (spotRepository.count() > 0) {
            return;
        }

        Instant t1 = ZonedDateTime.of(2026, 6, 12, 10, 0, 0, 0, ZoneOffset.ofHours(9)).toInstant();
        Instant t2 = ZonedDateTime.of(2026, 5, 20, 9, 0, 0, 0, ZoneOffset.ofHours(9)).toInstant();
        Instant t3 = ZonedDateTime.of(2026, 1, 10, 9, 0, 0, 0, ZoneOffset.ofHours(9)).toInstant();

        SmokingSpot spot1 = SmokingSpot.builder()
                .id("spot-1")
                .name("駅裏の自販機横スポット")
                .latitude(34.5106)
                .longitude(135.5964)
                .type(SpotType.OUTDOOR)
                .hasAshtray(true)
                .official(false)
                .memo("夜は少し暗いので注意。灰皿は綺麗にされてます。")
                .avgRating(4.5)
                .reviewCount(2)
                .likeCount(42)
                .createdBy("たばこ好き@大阪")
                .createdAt(t1)
                .updatedAt(t1)
                .build();

        SmokingSpot spot2 = SmokingSpot.builder()
                .id("spot-2")
                .name("商店街裏の一服スポット")
                .latitude(34.5132)
                .longitude(135.5991)
                .type(SpotType.OUTDOOR)
                .hasAshtray(false)
                .official(false)
                .memo("灰皿なし、携帯灰皿推奨。人通り少なめ。")
                .avgRating(3.8)
                .reviewCount(0)
                .likeCount(20)
                .createdBy("みかん")
                .createdAt(t2)
                .updatedAt(t2)
                .build();

        SmokingSpot spot3 = SmokingSpot.builder()
                .id("spot-3")
                .name("市役所前 公式喫煙所")
                .latitude(34.5088)
                .longitude(135.5940)
                .type(SpotType.OUTDOOR)
                .hasAshtray(true)
                .official(true)
                .memo("屋根付きで雨の日も安心。")
                .avgRating(4.2)
                .reviewCount(0)
                .likeCount(55)
                .createdBy("運営")
                .createdAt(t3)
                .updatedAt(t3)
                .build();

        spotRepository.save(spot1);
        spotRepository.save(spot2);
        spotRepository.save(spot3);

        reviewRepository.save(Review.builder()
                .id("review-1")
                .spot(spot1)
                .userName("たばこ好き@大阪")
                .comment("夜遅くまで空いてて助かる。灰皿もきれい。")
                .rating(5)
                .createdAt(ZonedDateTime.of(2026, 6, 15, 21, 0, 0, 0, ZoneOffset.ofHours(9)).toInstant())
                .build());

        reviewRepository.save(Review.builder()
                .id("review-2")
                .spot(spot1)
                .userName("みかん")
                .comment("雨の日は屋根がないので少し濡れます。")
                .rating(4)
                .createdAt(ZonedDateTime.of(2026, 6, 1, 8, 0, 0, 0, ZoneOffset.ofHours(9)).toInstant())
                .build());
    }
}
