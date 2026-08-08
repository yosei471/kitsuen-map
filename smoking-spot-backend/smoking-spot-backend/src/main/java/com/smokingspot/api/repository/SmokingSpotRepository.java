package com.smokingspot.api.repository;

import com.smokingspot.api.entity.SmokingSpot;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SmokingSpotRepository extends JpaRepository<SmokingSpot, String> {
}
