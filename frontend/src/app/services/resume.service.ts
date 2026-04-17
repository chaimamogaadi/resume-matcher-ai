import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Resume } from '../models/resume.model';


@Injectable({ providedIn: 'root' })
export class ResumeService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/resumes';

  // Uploads a PDF file — uses FormData because it's a multipart/form-data request
  uploadResume(file: File): Observable<Resume> {
    const formData = new FormData();
    formData.append('file', file); // 'file' must match @RequestParam("file") in Spring
    return this.http.post<Resume>(`${this.apiUrl}/upload`, formData);
  }

  // Fetches all resumes belonging to the logged-in user
  getMyResumes(): Observable<Resume[]> {
    return this.http.get<Resume[]>(this.apiUrl);
  }
}