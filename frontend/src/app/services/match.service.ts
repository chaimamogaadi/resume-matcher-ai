import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MatchRequest, MatchResponse } from '../models/match.model';

@Injectable({ providedIn: 'root' })
export class MatchService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/matches';

  // Sends a resume ID + job ID to the backend to trigger AI matching
  runMatch(request: MatchRequest): Observable<MatchResponse> {
    return this.http.post<MatchResponse>(this.apiUrl, request);
  }

  // Fetches all past match results for the logged-in user
  getMyMatches(): Observable<MatchResponse[]> {
    return this.http.get<MatchResponse[]>(this.apiUrl);
  }
}