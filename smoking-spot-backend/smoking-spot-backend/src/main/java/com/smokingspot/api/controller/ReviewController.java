package com.smokingspot.api.controller;

import com.smokingspot.api.dto.ReviewCreateRequest;
import com.smokingspot.api.dto.ReviewResponse;
import com.smokingspot.api.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/spots/{spotId}/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    // GET /api/spots/{spotId}/reviews
    @GetMapping
    public List<ReviewResponse> getReviews(@PathVariable String spotId) {
        return reviewService.findBySpot(spotId);
    }

    // POST /api/spots/{spotId}/reviews
    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(
            @PathVariable String spotId,
            @Valid @RequestBody ReviewCreateRequest request
    ) {
        ReviewResponse created = reviewService.create(spotId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
