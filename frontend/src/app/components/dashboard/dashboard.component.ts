import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatchResponse } from '../../models/match.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page">
      <div class="card">

        @if (!match) {
          <div class="empty">
            <p>No match result to display.</p>
            <a routerLink="/job" class="btn-primary">Run a Match</a>
          </div>
        } @else {

          <div class="score-section">
            <div class="score-circle" [class]="scoreClass()">
              <span class="score-number">{{ match.matchScore >= 0 ? match.matchScore : '?' }}</span>
              <span class="score-label">/ 100</span>
            </div>
            <div class="score-text">
              <h2>Match Score</h2>
              <p class="score-desc">{{ scoreDescription() }}</p>
            </div>
          </div>

          <div class="section">
            <h3>Missing Skills</h3>
            @if (match.missingSkills) {
              <div class="skills-list">
                @for (skill of splitSkills(); track skill) {
                  <span class="skill-tag">{{ skill }}</span>
                }
              </div>
            } @else {
              <p class="muted">See raw response below.</p>
            }
          </div>

          <div class="section">
            <h3>AI Advice</h3>
            @if (match.advice) {
              <p class="advice-text">{{ match.advice }}</p>
            } @else {
              <p class="muted">See raw response below.</p>
            }
          </div>

          <div class="section">
            <h3>Raw AI Response</h3>
            <pre class="raw-response">{{ match.rawAiResponse }}</pre>
          </div>

          <div class="actions">
            <a routerLink="/job" class="btn-primary">New Match</a>
            <a routerLink="/history" class="btn-secondary">View History</a>
          </div>
        }

      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; justify-content: center; padding: 2rem; background: #f1f5f9; min-height: 90vh; }
    .card { background: white; padding: 2.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); width: 100%; max-width: 680px; height: fit-content; }
    .empty { text-align: center; padding: 3rem; color: #64748b; }
    .score-section { display: flex; align-items: center; gap: 2rem; margin-bottom: 2rem; padding-bottom: 2rem; border-bottom: 1px solid #e2e8f0; }
    .score-circle { width: 110px; height: 110px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; border: 6px solid #e2e8f0; }
    .score-circle.high { border-color: #22c55e; background: #f0fdf4; }
    .score-circle.mid  { border-color: #f59e0b; background: #fffbeb; }
    .score-circle.low  { border-color: #ef4444; background: #fef2f2; }
    .score-circle.unknown { border-color: #94a3b8; background: #f8fafc; }
    .score-number { font-size: 2.2rem; font-weight: 700; line-height: 1; color: #1e293b; }
    .score-label { font-size: 0.8rem; color: #64748b; }
    h2 { margin: 0 0 0.3rem; color: #1e293b; }
    .score-desc { color: #64748b; margin: 0; }
    .section { margin-bottom: 1.8rem; }
    h3 { color: #1e293b; margin-bottom: 0.75rem; font-size: 1rem; }
    .skills-list { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .skill-tag { background: #eff6ff; color: #1d4ed8; padding: 0.3rem 0.75rem; border-radius: 20px; font-size: 0.85rem; }
    .advice-text { color: #374151; line-height: 1.7; background: #f8fafc; padding: 1rem; border-radius: 8px; margin: 0; }
    .raw-response { background: #1e293b; color: #e2e8f0; padding: 1rem; border-radius: 8px; font-size: 0.82rem; white-space: pre-wrap; word-break: break-word; max-height: 300px; overflow-y: auto; margin: 0; }
    .muted { color: #94a3b8; font-size: 0.9rem; }
    .actions { display: flex; gap: 1rem; margin-top: 1.5rem; }
    .btn-primary { padding: 0.7rem 1.5rem; background: #0ea5e9; color: white; border: none; border-radius: 8px; font-size: 0.95rem; cursor: pointer; text-decoration: none; display: inline-block; }
    .btn-secondary { padding: 0.7rem 1.5rem; background: #f1f5f9; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.95rem; text-decoration: none; display: inline-block; }
  `]
})
export class DashboardComponent implements OnInit {
  private route = inject(ActivatedRoute);

  match: MatchResponse | null = null;

ngOnInit() {
  const allData = this.route.snapshot.data;
  const matches: MatchResponse[] = this.route.snapshot.data['matches'] ?? [];
  
  console.log('=== DASHBOARD snapshot.data ===', allData);
  console.log('=== matches array ===', matches);
  
  const matchId = this.route.snapshot.queryParamMap.get('matchId');
  this.match = matchId
    ? (matches.find(m => m.id === Number(matchId)) ?? matches[0] ?? null)
    : (matches[0] ?? null);
    
  console.log('=== final match ===', this.match);
}

  scoreClass(): string {
    if (!this.match || this.match.matchScore < 0) return 'unknown';
    if (this.match.matchScore >= 70) return 'high';
    if (this.match.matchScore >= 40) return 'mid';
    return 'low';
  }

  scoreDescription(): string {
    if (!this.match || this.match.matchScore < 0) return 'Score could not be parsed.';
    if (this.match.matchScore >= 70) return 'Strong match — you meet most requirements.';
    if (this.match.matchScore >= 40) return 'Moderate match — some gaps to address.';
    return 'Low match — significant gaps identified.';
  }

  splitSkills(): string[] {
    if (!this.match?.missingSkills) return [];
    return this.match.missingSkills.split(',').map(s => s.trim()).filter(s => s.length > 0);
  }
}