package com.resumematcher.repository;

import com.resumematcher.model.Resume;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResumeRepository extends JpaRepository<Resume, Long> {

    // Fetch all resumes belonging to a specific user
    List<Resume> findByUserId(Long userId);
}