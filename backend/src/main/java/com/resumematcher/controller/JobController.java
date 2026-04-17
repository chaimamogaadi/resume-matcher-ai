package com.resumematcher.controller;

import com.resumematcher.model.Job;
import com.resumematcher.service.JobService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    // POST /api/jobs — saves a new job description
    @PostMapping
    public ResponseEntity<Job> saveJob(@RequestBody Map<String, String> body) {
        try {
            Job job = jobService.saveJob(body.get("title"), body.get("description"));
            return ResponseEntity.ok(job);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // GET /api/jobs — returns all jobs for the logged-in user
    @GetMapping
    public ResponseEntity<List<Job>> getMyJobs() {
        return ResponseEntity.ok(jobService.getMyJobs());
    }
}