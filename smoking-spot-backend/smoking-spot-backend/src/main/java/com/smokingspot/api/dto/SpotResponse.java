package com.smokingspot.api.dto;

import com.smokingspot.api.entity.SmokingSpot;
import com.smokingspot.api.entity.SpotType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpotResponse {

    private String id;
    private String name;
    private double latitude;
    private double longitude;
    private SpotType type;
    private boolean hasAshtray;
    private boolean isOfficial;
    private String memo;
    private String photoUrl;
    private double avgRating;
    private int reviewCount;
    private int likeCount;
    private String createdBy;
    private Instant createdAt;
    private Double distanceKm;

    public static SpotResponse from(SmokingSpot spot, Double distanceKm) {
        return SpotResponse.builder()
                .id(spot.getId())
                .name(spot.getName())
                .latitude(spot.getLatitude())
                .longitude(spot.getLongitude())
                .type(spot.getType())
                .hasAshtray(spot.isHasAshtray())
                .isOfficial(spot.isOfficial())
                .memo(spot.getMemo())
                .photoUrl(spot.getPhotoUrl())
                .avgRating(spot.getAvgRating())
                .reviewCount(spot.getReviewCount())
                .likeCount(spot.getLikeCount())
                .createdBy(spot.getCreatedBy())
                .createdAt(spot.getCreatedAt())
                .distanceKm(distanceKm)
                .build();
    }
}
