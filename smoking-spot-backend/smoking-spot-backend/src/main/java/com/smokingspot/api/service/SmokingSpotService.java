package com.smokingspot.api.service;

import com.smokingspot.api.dto.SpotCreateRequest;
import com.smokingspot.api.dto.SpotResponse;
import com.smokingspot.api.dto.SpotUpdateRequest;
import com.smokingspot.api.entity.SmokingSpot;
import com.smokingspot.api.exception.ResourceNotFoundException;
import com.smokingspot.api.repository.SmokingSpotRepository;
import com.smokingspot.api.util.GeoUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SmokingSpotService {

    private final SmokingSpotRepository spotRepository;

    // 現在地から半径radiusKm以内のスポットを距離順で返す。
    // データ量が少ないうちは全件取得してフィルタする方式で十分だが、
    // 増えてきたらDB側の範囲検索(bounding box)やPostGISへの移行を検討する。
    @Transactional(readOnly = true)
    public List<SpotResponse> findNearby(double lat, double lng, double radiusKm) {
        return spotRepository.findAll().stream()
                .map(spot -> {
                    double distance = GeoUtils.distanceKm(lat, lng, spot.getLatitude(), spot.getLongitude());
                    return SpotResponse.from(spot, distance);
                })
                .filter(res -> res.getDistanceKm() <= radiusKm)
                .sorted(Comparator.comparingDouble(SpotResponse::getDistanceKm))
                .toList();
    }

    @Transactional(readOnly = true)
    public SpotResponse findById(String id) {
        SmokingSpot spot = getSpotOrThrow(id);
        return SpotResponse.from(spot, null);
    }

    @Transactional
    public SpotResponse create(SpotCreateRequest request) {
        Instant now = Instant.now();
        SmokingSpot spot = SmokingSpot.builder()
                .id(UUID.randomUUID().toString())
                .name(request.getName())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .type(request.getType())
                .hasAshtray(request.isHasAshtray())
                .official(false)
                .memo(request.getMemo())
                .photoUrl(request.getPhotoUrl())
                .avgRating(0)
                .reviewCount(0)
                .likeCount(0)
                .createdBy("あなた")
                .createdAt(now)
                .updatedAt(now)
                .build();
        spotRepository.save(spot);
        return SpotResponse.from(spot, null);
    }

    @Transactional
    public SpotResponse update(String id, SpotUpdateRequest request) {
        SmokingSpot spot = getSpotOrThrow(id);
        spot.setName(request.getName());
        spot.setType(request.getType());
        spot.setHasAshtray(request.isHasAshtray());
        spot.setMemo(request.getMemo());
        spot.setPhotoUrl(request.getPhotoUrl());
        spot.setUpdatedAt(Instant.now());
        spotRepository.save(spot);
        return SpotResponse.from(spot, null);
    }

    @Transactional
    public void delete(String id) {
        SmokingSpot spot = getSpotOrThrow(id);
        spotRepository.delete(spot);
    }

    @Transactional
    public int like(String id) {
        SmokingSpot spot = getSpotOrThrow(id);
        spot.setLikeCount(spot.getLikeCount() + 1);
        spotRepository.save(spot);
        return spot.getLikeCount();
    }

    protected SmokingSpot getSpotOrThrow(String id) {
        return spotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("スポットが見つかりません: " + id));
    }
}
