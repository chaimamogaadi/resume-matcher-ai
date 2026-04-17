package com.resumematcher.dto;

import lombok.Data;

// The frontend sends this to trigger an AI match
@Data
public class MatchRequest {
    private Long resumeId;
    private Long jobId;
}