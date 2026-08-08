package com.smokingspot.api.repository;

import com.smokingspot.api.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, String> {

    List<Review> findBySpotIdOrderByCreatedAtDesc(String spotId);
}
