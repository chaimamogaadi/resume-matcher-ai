import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { MatchService } from './match.service';
import { MatchResponse } from '../models/match.model';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

// Loads match data BEFORE the component renders — no more loading flicker
export const matchResolver: ResolveFn<MatchResponse[]> = () => {
  return inject(MatchService).getMyMatches().pipe(
    catchError(() => of([])) // return empty array on error instead of crashing
  );
};