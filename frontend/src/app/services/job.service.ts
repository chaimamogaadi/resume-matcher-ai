import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Job } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class JobService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/jobs';

  // Saves a new job description
  saveJob(title: string, description: string): Observable<Job> {
    return this.http.post<Job>(this.apiUrl, { title, description });
  }

  // Fetches all jobs belonging to the logged-in user
  getMyJobs(): Observable<Job[]> {
    return this.http.get<Job[]>(this.apiUrl);
  }
}