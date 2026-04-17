import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { JobService } from '../../../services/job.service';
import { ResumeService } from '../../../services/resume.service';
import { MatchService } from '../../../services/match.service';
import { Job } from '../../../models/job.model';
import { Resume } from '../../../models/resume.model';

@Component({
  selector: 'app-job-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <div class="card">
        <h2>Add Job Description</h2>
        <p class="subtitle">Paste a job posting and select a resume — we'll use AI to score the match</p>

        @if (errorMessage) {
          <div class="error-box">{{ errorMessage }}</div>
        }

        <div class="form-group">
          <label>Job Title</label>
          <input type="text" [(ngModel)]="jobTitle" placeholder="e.g. Senior Frontend Developer" class="input" />
        </div>

        <div class="form-group">
          <label>Job Description</label>
          <textarea
            [(ngModel)]="jobDescription"
            placeholder="Paste the full job description here..."
            class="textarea"
            rows="8"
          ></textarea>
        </div>

        <button class="btn-secondary" (click)="saveJob()" [disabled]="savingJob">
          @if (savingJob) { Saving... } @else { Save Job }
        </button>

        <!-- Match section — only shown once we have both resumes and jobs -->
        @if (resumes.length > 0 && jobs.length > 0) {
          <div class="match-section">
            <h3>Run AI Match</h3>

            <div class="form-group">
              <label>Select Resume</label>
              <select [(ngModel)]="selectedResumeId" class="input">
                <option value="">-- Choose a resume --</option>
                @for (resume of resumes; track resume.id) {
                  <option [value]="resume.id">{{ resume.fileName }}</option>
                }
              </select>
            </div>

            <div class="form-group">
              <label>Select Job</label>
              <select [(ngModel)]="selectedJobId" class="input">
                <option value="">-- Choose a job --</option>
                @for (job of jobs; track job.id) {
                  <option [value]="job.id">{{ job.title }}</option>
                }
              </select>
            </div>

           @if (matchLoading) {
                <div class="loading-info">
                    <div class="spinner"></div>
                    <p>AI is analysing your resume... This can take 1–3 minutes.</p>
                    <p class="muted">Check the Spring Boot console to see live progress.</p>
                </div>
                }

                <button
                class="btn-primary"
                (click)="runMatch()"
                [disabled]="!selectedResumeId || !selectedJobId || matchLoading"
                >
                @if (matchLoading) { Analysing... } @else { Run AI Match }
                </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; justify-content: center; padding: 2rem; background: #f1f5f9; min-height: 90vh; }
    .card { background: white; padding: 2.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); width: 100%; max-width: 600px; height: fit-content; }
    h2 { margin: 0 0 0.25rem; color: #1e293b; }
    .subtitle { color: #64748b; margin-bottom: 1.5rem; font-size: 0.95rem; }
    .form-group { margin-bottom: 1.2rem; }
    label { display: block; margin-bottom: 0.4rem; color: #374151; font-size: 0.9rem; font-weight: 500; }
    .input {
      width: 100%;
      padding: 0.65rem 0.9rem;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.95rem;
      box-sizing: border-box;
    }
    .textarea {
      width: 100%;
      padding: 0.65rem 0.9rem;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.95rem;
      box-sizing: border-box;
      resize: vertical;
      font-family: inherit;
    }
    .input:focus, .textarea:focus { outline: none; border-color: #38bdf8; }
    .btn-secondary {
      padding: 0.65rem 1.5rem;
      background: #f1f5f9;
      color: #1e293b;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.95rem;
      cursor: pointer;
      transition: background 0.2s;
    }
    .btn-secondary:hover:not(:disabled) { background: #e2e8f0; }
    .btn-primary {
      width: 100%;
      padding: 0.75rem;
      background: #0ea5e9;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      transition: background 0.2s;
    }
    .btn-primary:hover:not(:disabled) { background: #0284c7; }
    .btn-primary:disabled, .btn-secondary:disabled { opacity: 0.6; cursor: not-allowed; }
    .error-box { background: #fee2e2; color: #b91c1c; padding: 0.75rem; border-radius: 8px; margin-bottom: 1rem; font-size: 0.9rem; }
    .match-section { margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid #e2e8f0; }
    h3 { color: #1e293b; margin-bottom: 1rem; }
    .loading-info { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 1rem; margin-bottom: 1rem; text-align: center; }
    .loading-info p { margin: 0.3rem 0; color: #0369a1; font-size: 0.9rem; }
    .muted { color: #94a3b8 !important; font-size: 0.82rem !important; }
    .spinner { width: 28px; height: 28px; border: 3px solid #bae6fd; border-top-color: #0ea5e9; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 0.5rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class JobInputComponent {
  private jobService = inject(JobService);
  private resumeService = inject(ResumeService);
  private matchService = inject(MatchService);
  private router = inject(Router);

  jobTitle = '';
  jobDescription = '';
  savingJob = false;
  matchLoading = false;
  errorMessage = '';

  resumes: Resume[] = [];
  jobs: Job[] = [];
  selectedResumeId: number | '' = '';
  selectedJobId: number | '' = '';

  constructor() {
    // Load existing resumes and jobs when page loads
    this.resumeService.getMyResumes().subscribe({ next: (d) => this.resumes = d });
    this.jobService.getMyJobs().subscribe({ next: (d) => this.jobs = d });
  }

  saveJob() {
    if (!this.jobTitle || !this.jobDescription) {
      this.errorMessage = 'Please fill in both title and description.';
      return;
    }
    this.savingJob = true;
    this.jobService.saveJob(this.jobTitle, this.jobDescription).subscribe({
      next: (job) => {
        this.savingJob = false;
        this.jobs.unshift(job);
        this.selectedJobId = job.id;
        this.jobTitle = '';
        this.jobDescription = '';
        this.errorMessage = '';
      },
      error: () => {
        this.savingJob = false;
        this.errorMessage = 'Failed to save job.';
      }
    });
  }

  runMatch() {
    if (!this.selectedResumeId || !this.selectedJobId) return;

    this.matchLoading = true;
    this.errorMessage = '';

    // Show a message so the user knows it's working
    console.log('Starting AI match — this can take 1-3 minutes on small models...');

    this.matchService.runMatch({
        resumeId: Number(this.selectedResumeId),
        jobId: Number(this.selectedJobId)
    }).subscribe({
        next: (result) => {
        console.log('Match result received:', result);
        this.matchLoading = false;
        this.router.navigate(['/dashboard'], { queryParams: { matchId: result.id } });
        },
        error: (err) => {
        this.matchLoading = false;
        console.error('Match error:', err);

        // Try to extract the real message from Spring Boot's response body
        const serverMessage = err?.error;
        if (typeof serverMessage === 'string') {
            this.errorMessage = 'Server error: ' + serverMessage;
        } else {
            this.errorMessage = 'AI matching failed (500). Check Spring Boot console.';
        }
        }
    });
    }
}