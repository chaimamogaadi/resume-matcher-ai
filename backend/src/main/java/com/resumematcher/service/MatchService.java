package com.resumematcher.service;

import com.resumematcher.dto.MatchResponse;
import com.resumematcher.model.Job;
import com.resumematcher.model.MatchResult;
import com.resumematcher.model.Resume;
import com.resumematcher.model.User;
import com.resumematcher.repository.JobRepository;
import com.resumematcher.repository.MatchResultRepository;
import com.resumematcher.repository.ResumeRepository;
import com.resumematcher.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MatchService {

    private final MatchResultRepository matchResultRepository;
    private final ResumeRepository resumeRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final OllamaService ollamaService;

    public MatchService(MatchResultRepository matchResultRepository,
                        ResumeRepository resumeRepository,
                        JobRepository jobRepository,
                        UserRepository userRepository,
                        OllamaService ollamaService) {
        this.matchResultRepository = matchResultRepository;
        this.resumeRepository = resumeRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.ollamaService = ollamaService;
    }

    // Gets the currently logged-in user
    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Converts a MatchResult entity into a MatchResponse DTO for the API
    private MatchResponse toResponse(MatchResult result) {
        MatchResponse response = new MatchResponse();
        response.setId(result.getId());
        response.setMatchScore(result.getMatchScore() != null ? result.getMatchScore() : -1);
        response.setMissingSkills(result.getMissingSkills());
        response.setAdvice(result.getAdvice());
        response.setRawAiResponse(result.getRawAiResponse());
        response.setCreatedAt(result.getCreatedAt().toString());
        return response;
    }

    // Runs the full AI matching flow: load data → call Ollama → parse → save → return result
    public MatchResponse runMatch(Long resumeId, Long jobId) throws Exception {
        User currentUser = getCurrentUser();

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new RuntimeException("Resume not found"));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        // Call Ollama with resume text and job description
        String rawAiResponse = ollamaService.callOllama(resume.getExtractedText(), job.getDescription());

        // Try to parse structured fields — fall back gracefully if tinyllama didn't follow the format
        int score = ollamaService.parseScore(rawAiResponse);
        String missingSkills = ollamaService.parseMissingSkills(rawAiResponse);
        String advice = ollamaService.parseAdvice(rawAiResponse);

        // Save everything to the database
        MatchResult result = new MatchResult();
        result.setUser(currentUser);
        result.setResume(resume);
        result.setJob(job);
        result.setMatchScore(score);
        result.setMissingSkills(missingSkills);
        result.setAdvice(advice);
        result.setRawAiResponse(rawAiResponse);
        matchResultRepository.save(result);

        return toResponse(result);
    }
    // Returns all past match results for the current user as safe DTOs
    public List<MatchResponse> getMyMatches() {
        try {
            List<MatchResult> results = matchResultRepository
                    .findByUserIdOrderByCreatedAtDesc(getCurrentUser().getId());
            System.out.println("=== FOUND " + results.size() + " MATCH RESULTS ===");
            return results.stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            System.err.println("=== ERROR IN getMyMatches: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to load matches: " + e.getMessage());
        }
    }


}