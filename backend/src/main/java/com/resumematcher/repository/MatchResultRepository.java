package com.resumematcher.repository;

import com.resumematcher.model.MatchResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MatchResultRepository extends JpaRepository<MatchResult, Long> {

    // Get all match results for a user, newest first
    List<MatchResult> findByUserIdOrderByCreatedAtDesc(Long userId);
}