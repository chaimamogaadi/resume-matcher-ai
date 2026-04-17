import { Component, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { MatchResponse } from '../../../models/match.model';
import { SlicePipe } from '@angular/common';
@Component({
  selector: 'app-history',
  standalone: true,
    imports: [SlicePipe, RouterLink],
  template: `
    <div class="page">
      <div class="card">
        <div class="header">
          <h2>Match History</h2>
          <a routerLink="/job" class="btn-primary">New Match</a>
        </div>

        @if (matches.length === 0) {
          <div class="empty">
            <p>No matches yet.</p>
            <a routerLink="/upload">Upload a resume to get started</a>
          </div>
        } @else {
          @for (match of matches; track match.id) {
            <div class="match-card" [class]="scoreClass(match.matchScore)">
              <div class="match-top">
                <div class="badge" [class]="'badge-' + scoreClass(match.matchScore)">
                  {{ match.matchScore >= 0 ? match.matchScore + '%' : '?' }}
                </div>
                <span class="match-date">{{ match.createdAt | slice:0:10 }}</span>
              </div>

              @if (match.missingSkills) {
                <p class="skills-label">Missing: <span class="skills-text">{{ match.missingSkills }}</span></p>
              }

              @if (match.advice) {
                <p class="advice">{{ match.advice | slice:0:150 }}...</p>
              }

              <button class="toggle-btn" (click)="toggleRaw(match.id)">
                {{ expandedId === match.id ? 'Hide' : 'Show' }} raw AI response
              </button>

              @if (expandedId === match.id) {
                <pre class="raw">{{ match.rawAiResponse }}</pre>
              }
            </div>
          }
        }

      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; justify-content: center; padding: 2rem; background: #f1f5f9; min-height: 90vh; }
    .card { background: white; padding: 2.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); width: 100%; max-width: 700px; height: fit-content; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    h2 { margin: 0; color: #1e293b; }
    .btn-primary { padding: 0.6rem 1.2rem; background: #0ea5e9; color: white; border: none; border-radius: 8px; text-decoration: none; font-size: 0.9rem; }
    .empty { text-align: center; padding: 3rem; color: #64748b; }
    .match-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 1.25rem; margin-bottom: 1rem; border-left: 4px solid #e2e8f0; }
    .match-card.high { border-left-color: #22c55e; }
    .match-card.mid  { border-left-color: #f59e0b; }
    .match-card.low  { border-left-color: #ef4444; }
    .match-top { display: flex; align-items: center; gap: 1rem; margin-bottom: 0.75rem; }
    .badge { width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.9rem; flex-shrink: 0; }
    .badge-high { background: #f0fdf4; color: #15803d; }
    .badge-mid  { background: #fffbeb; color: #b45309; }
    .badge-low  { background: #fef2f2; color: #b91c1c; }
    .badge-unknown { background: #f8fafc; color: #64748b; }
    .match-date { color: #94a3b8; font-size: 0.85rem; }
    .skills-label { font-size: 0.85rem; color: #64748b; margin: 0 0 0.5rem; }
    .skills-text { color: #1e293b; }
    .advice { color: #374151; font-size: 0.9rem; line-height: 1.6; margin: 0 0 0.75rem; }
    .toggle-btn { background: none; border: none; color: #0ea5e9; cursor: pointer; font-size: 0.85rem; padding: 0; }
    .raw { background: #1e293b; color: #e2e8f0; padding: 0.75rem; border-radius: 6px; margin-top: 0.75rem; font-size: 0.8rem; white-space: pre-wrap; word-break: break-word; max-height: 200px; overflow-y: auto; }
  `]
})
export class HistoryComponent implements OnInit {

  // Constructor injection instead of inject() — fixes the red 'route' error
  constructor(private route: ActivatedRoute) {}

  matches: MatchResponse[] = [];
  expandedId: number | null = null;

  ngOnInit() {
    console.log('=== HISTORY snapshot.data ===', this.route.snapshot.data);
    this.matches = this.route.snapshot.data['matches'] ?? [];
    console.log('=== HISTORY matches ===', this.matches);
  }

  toggleRaw(id: number) {
    this.expandedId = this.expandedId === id ? null : id;
  }

  scoreClass(score: number): string {
    if (score < 0) return 'unknown';
    if (score >= 70) return 'high';
    if (score >= 40) return 'mid';
    return 'low';
  }
}