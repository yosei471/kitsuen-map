package com.smokingspot.api.controller;

import com.smokingspot.api.dto.LikeResponse;
import com.smokingspot.api.dto.SpotCreateRequest;
import com.smokingspot.api.dto.SpotResponse;
import com.smokingspot.api.dto.SpotUpdateRequest;
import com.smokingspot.api.service.SmokingSpotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/spots")
@RequiredArgsConstructor
public class SmokingSpotController {

    private final SmokingSpotService spotService;

    // GET /api/spots?lat=&lng=&radius=
    @GetMapping
    public List<SpotResponse> getNearbySpots(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "5") double radius
    ) {
        return spotService.findNearby(lat, lng, radius);
    }

    // GET /api/spots/{id}
    @GetMapping("/{id}")
    public SpotResponse getSpot(@PathVariable String id) {
        return spotService.findById(id);
    }

    // POST /api/spots
    @PostMapping
    public ResponseEntity<SpotResponse> createSpot(@Valid @RequestBody SpotCreateRequest request) {
        SpotResponse created = spotService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // PUT /api/spots/{id}
    @PutMapping("/{id}")
    public SpotResponse updateSpot(@PathVariable String id, @Valid @RequestBody SpotUpdateRequest request) {
        return spotService.update(id, request);
    }

    // DELETE /api/spots/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSpot(@PathVariable String id) {
        spotService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // POST /api/spots/{id}/like
    @PostMapping("/{id}/like")
    public LikeResponse likeSpot(@PathVariable String id) {
        int likeCount = spotService.like(id);
        return new LikeResponse(likeCount);
    }
}
