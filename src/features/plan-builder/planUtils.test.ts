import { describe, expect, it } from 'vitest';
import {
  calculateTimeDifference,
  calculateTotalMinutes,
} from './planUtils';
import type { PlanDrill } from './types';

describe('plan time calculations', () => {
  const drills: PlanDrill[] = [
    { id: '550e8400-e29b-41d4-a716-446655440000', name: 'ウォームアップ', durationMinutes: 15 },
    { id: '550e8400-e29b-41d4-a716-446655440001', name: 'パス練習', durationMinutes: 25 },
  ];

  it('sums the session durations and compares them with the target', () => {
    expect(calculateTotalMinutes(drills)).toBe(40);
    expect(calculateTimeDifference(drills, 60)).toBe(-20);
    expect(calculateTimeDifference(drills, 40)).toBe(0);
    expect(calculateTimeDifference(drills, 30)).toBe(10);
  });

  it('returns zero for a session with no drills', () => {
    expect(calculateTotalMinutes([])).toBe(0);
  });
});
