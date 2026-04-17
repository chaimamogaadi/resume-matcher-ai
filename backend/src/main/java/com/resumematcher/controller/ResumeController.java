package com.resumematcher.controller;

import com.resumematcher.model.Resume;
import com.resumematcher.service.ResumeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    // POST /api/resumes/upload — accepts a PDF file, extracts text, saves to DB
    @PostMapping("/upload")
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file) {
        try {
            Resume resume = resumeService.uploadResume(file);
            return ResponseEntity.ok(resume);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // GET /api/resumes — returns all resumes for the logged-in user
    @GetMapping
    public ResponseEntity<List<Resume>> getMyResumes() {
        return ResponseEntity.ok(resumeService.getMyResumes());
    }
}