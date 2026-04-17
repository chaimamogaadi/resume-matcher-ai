package com.resumematcher.service;

import com.resumematcher.model.Job;
import com.resumematcher.model.User;
import com.resumematcher.repository.JobRepository;
import com.resumematcher.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobService(JobRepository jobRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    // Gets the currently logged-in user
    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Saves a new job description to the database
    public Job saveJob(String title, String description) {
        Job job = new Job();
        job.setUser(getCurrentUser());
        job.setTitle(title);
        job.setDescription(description);
        return jobRepository.save(job);
    }

    // Returns all jobs created by the current user
    public List<Job> getMyJobs() {
        return jobRepository.findByUserId(getCurrentUser().getId());
    }
}