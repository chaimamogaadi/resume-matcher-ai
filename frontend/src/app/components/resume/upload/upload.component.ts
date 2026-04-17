import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ResumeService } from '../../../services/resume.service';
import { Resume } from '../../../models/resume.model';
import { SlicePipe } from '@angular/common';
@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [SlicePipe],
  template: `
    <div class="page">
      <div class="card">
        <h2>Upload Your Resume</h2>
        <p class="subtitle">Upload a PDF — we'll extract the text and use it for AI matching</p>

        <!-- Drag-and-drop zone -->
        <div
          class="drop-zone"
          [class.has-file]="selectedFile"
          (click)="fileInput.click()"
          (dragover)="$event.preventDefault()"
          (drop)="onDrop($event)"
        >
          @if (selectedFile) {
            <div class="file-info">
              <span class="file-icon">📄</span>
              <span class="file-name">{{ selectedFile.name }}</span>
              <span class="file-size">{{ formatSize(selectedFile.size) }}</span>
            </div>
          } @else {
            <div class="drop-hint">
              <span class="upload-icon">⬆</span>
              <p>Click to browse or drag & drop your PDF here</p>
            </div>
          }
        </div>

        <!-- Hidden file input -->
        <input
          #fileInput
          type="file"
          accept=".pdf"
          style="display:none"
          (change)="onFileSelected($event)"
        />

        @if (errorMessage) {
          <div class="error-box">{{ errorMessage }}</div>
        }

        @if (successMessage) {
          <div class="success-box">{{ successMessage }}</div>
        }

        <button
          class="btn-primary"
          (click)="upload()"
          [disabled]="!selectedFile || loading"
        >
          @if (loading) { Uploading... } @else { Upload Resume }
        </button>

        <!-- Previously uploaded resumes -->
        @if (resumes.length > 0) {
          <div class="resume-list">
            <h3>Your Resumes</h3>
            @for (resume of resumes; track resume.id) {
              <div class="resume-item">
                <span class="resume-name">{{ resume.fileName }}</span>
                <span class="resume-date">{{ resume.uploadedAt | slice:0:10 }}</span>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; justify-content: center; padding: 2rem; background: #f1f5f9; min-height: 90vh; }
    .card { background: white; padding: 2.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); width: 100%; max-width: 560px; height: fit-content; }
    h2 { margin: 0 0 0.25rem; color: #1e293b; }
    .subtitle { color: #64748b; margin-bottom: 1.5rem; font-size: 0.95rem; }
    .drop-zone {
      border: 2px dashed #cbd5e1;
      border-radius: 10px;
      padding: 2.5rem;
      text-align: center;
      cursor: pointer;
      transition: border-color 0.2s, background 0.2s;
      margin-bottom: 1rem;
    }
    .drop-zone:hover, .drop-zone.has-file { border-color: #0ea5e9; background: #f0f9ff; }
    .upload-icon { font-size: 2rem; display: block; margin-bottom: 0.5rem; }
    .drop-hint p { color: #64748b; margin: 0; font-size: 0.95rem; }
    .file-info { display: flex; flex-direction: column; align-items: center; gap: 0.3rem; }
    .file-icon { font-size: 2rem; }
    .file-name { font-weight: 500; color: #1e293b; }
    .file-size { color: #64748b; font-size: 0.85rem; }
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
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .error-box { background: #fee2e2; color: #b91c1c; padding: 0.75rem; border-radius: 8px; margin-bottom: 1rem; font-size: 0.9rem; }
    .success-box { background: #dcfce7; color: #15803d; padding: 0.75rem; border-radius: 8px; margin-bottom: 1rem; font-size: 0.9rem; }
    .resume-list { margin-top: 2rem; }
    h3 { color: #1e293b; margin-bottom: 1rem; font-size: 1rem; }
    .resume-item { display: flex; justify-content: space-between; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 0.5rem; }
    .resume-name { color: #1e293b; font-size: 0.9rem; }
    .resume-date { color: #94a3b8; font-size: 0.85rem; }
  `]
})
export class UploadComponent {
  private resumeService = inject(ResumeService);
  private router = inject(Router);

  selectedFile: File | null = null;
  loading = false;
  errorMessage = '';
  successMessage = '';
  resumes: Resume[] = [];

  constructor() {
    // Load existing resumes when component initialises
    this.resumeService.getMyResumes().subscribe({
      next: (data) => this.resumes = data,
      error: () => {}
    });
  }

  // Called when user picks a file via the file picker
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.setFile(input.files[0]);
    }
  }

  // Called when user drops a file onto the drop zone
  onDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) this.setFile(file);
  }

  setFile(file: File) {
    if (file.type !== 'application/pdf') {
      this.errorMessage = 'Please select a PDF file.';
      return;
    }
    this.selectedFile = file;
    this.errorMessage = '';
  }

  // Formats bytes into a readable string like "1.2 MB"
  formatSize(bytes: number): string {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  upload() {
    if (!this.selectedFile) return;

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.resumeService.uploadResume(this.selectedFile).subscribe({
      next: (resume) => {
        this.loading = false;
        this.successMessage = 'Resume uploaded successfully! Redirecting to job input...';
        this.resumes.unshift(resume); // add to top of list
        this.selectedFile = null;
        setTimeout(() => this.router.navigate(['/job']), 1500);
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Upload failed. Please try again.';
      }
    });
  }
}