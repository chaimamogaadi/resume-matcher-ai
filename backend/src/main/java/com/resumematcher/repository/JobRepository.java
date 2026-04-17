package com.resumematcher.repository;

import com.resumematcher.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {

    // Fetch all jobs entered by a specific user
    List<Job> findByUserId(Long userId);
}