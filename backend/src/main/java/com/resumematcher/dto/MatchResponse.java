package com.resumematcher.dto;

import com.resumematcher.model.MatchResult;
import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

// What we return to the frontend after AI matching
@Data
@AllArgsConstructor
@NoArgsConstructor
public class MatchResponse {
    private Long id;
    private int matchScore;
    private String missingSkills;
    private String advice;
    private String rawAiResponse; // fallback if structured parsing failed
    private String createdAt;
    // Safely converts a MatchResult entity to a MatchResponse DTO
    private MatchResponse toResponse(MatchResult result) {
        MatchResponse response = new MatchResponse();
        response.setId(result.getId());
        response.setMatchScore(result.getMatchScore() != null ? result.getMatchScore() : -1);
        response.setMissingSkills(result.getMissingSkills() != null ? result.getMissingSkills() : "");
        response.setAdvice(result.getAdvice() != null ? result.getAdvice() : "");
        response.setRawAiResponse(result.getRawAiResponse() != null ? result.getRawAiResponse() : "");
        // Safe null check on createdAt
        response.setCreatedAt(result.getCreatedAt() != null ? result.getCreatedAt().toString() : "");
        return response;
    }
}