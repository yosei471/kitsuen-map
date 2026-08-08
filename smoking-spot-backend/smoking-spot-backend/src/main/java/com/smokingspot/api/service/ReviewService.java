package com.smokingspot.api.service;

import com.smokingspot.api.dto.ReviewCreateRequest;
import com.smokingspot.api.dto.ReviewResponse;
import com.smokingspot.api.entity.Review;
import com.smokingspot.api.entity.SmokingSpot;
import com.smokingspot.api.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final SmokingSpotService spotService;

    @Transactional(readOnly = true)
    public List<ReviewResponse> findBySpot(String spotId) {
        // スポットの存在確認(なければ404)
        spotService.getSpotOrThrow(spotId);
        return reviewRepository.findBySpotIdOrderByCreatedAtDesc(spotId).stream()
                .map(ReviewResponse::from)
                .toList();
    }

    @Transactional
    public ReviewResponse create(String spotId, ReviewCreateRequest request) {
        SmokingSpot spot = spotService.getSpotOrThrow(spotId);

        Review review = Review.builder()
                .id(UUID.randomUUID().toString())
                .spot(spot)
                .userName("あなた")
                .comment(request.getComment())
                .rating(request.getRating())
                .createdAt(Instant.now())
                .build();
        reviewRepository.save(review);

        // 平均評価と件数をスポット側に反映(非正規化して一覧表示を高速化するため)
        double total = spot.getAvgRating() * spot.getReviewCount() + request.getRating();
        int newCount = spot.getReviewCount() + 1;
        spot.setReviewCount(newCount);
        spot.setAvgRating(Math.round((total / newCount) * 10.0) / 10.0);

        return ReviewResponse.from(review);
    }
}
