package com.resumematcher.controller;

import com.resumematcher.dto.MatchRequest;
import com.resumematcher.dto.MatchResponse;
import com.resumematcher.service.MatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchService matchService;

    public MatchController(MatchService matchService) {
        this.matchService = matchService;
    }

    // POST /api/matches — triggers AI matching
    @PostMapping
    public ResponseEntity<?> runMatch(@RequestBody MatchRequest request) {
        try {
            MatchResponse result = matchService.runMatch(request.getResumeId(), request.getJobId());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            // Print the full stack trace to Spring Boot console
            e.printStackTrace();
            // Send the real error message back to Angular
            return ResponseEntity
                    .internalServerError()
                    .body(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    // GET /api/matches — returns match history
    @GetMapping
    public ResponseEntity<List<MatchResponse>> getMyMatches() {
        return ResponseEntity.ok(matchService.getMyMatches());
    }
}