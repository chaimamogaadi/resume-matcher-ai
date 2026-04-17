export interface MatchRequest {
  resumeId: number;
  jobId: number;
}

export interface MatchResponse {
  id: number;
  matchScore: number;
  missingSkills: string;
  advice: string;
  rawAiResponse: string;
  createdAt: string;
}