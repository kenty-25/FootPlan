import { beforeEach, describe, expect, it } from 'vitest';
import { createBlankDrill, createBlankPlan } from '../planUtils';
import { planSchema } from '../types';
import { deletePlan, loadPlans, savePlan } from './planStorage';

beforeEach(() => {
  window.localStorage.clear();
});

describe('local plan storage', () => {
  it('creates, updates, reloads, and deletes a plan', () => {
    const plan = {
      ...createBlankPlan(),
      title: '週末のトレーニング',
      participantCount: null,
    };

    expect(savePlan(plan)).toHaveLength(1);
    expect(loadPlans()[0]?.title).toBe('週末のトレーニング');

    const updated = { ...plan, title: '更新したトレーニング' };
    expect(savePlan(updated)).toHaveLength(1);
    expect(loadPlans()[0]?.title).toBe('更新したトレーニング');

    expect(deletePlan(plan.id)).toHaveLength(0);
    expect(loadPlans()).toEqual([]);
  });

  it('reports corrupt stored JSON instead of treating it as an empty list', () => {
    window.localStorage.setItem('footplan.plans.v1', '{invalid');

    expect(() => loadPlans()).toThrow('保存済みの指導案データを読み取れません');
  });

  it('loads older saved plans with an empty review history', () => {
    const plan = planSchema.parse({
      ...createBlankPlan(),
      title: '既存の指導案',
      drills: [{ ...createBlankDrill(), name: '既存メニュー' }],
    });
    const legacyPlan: Record<string, unknown> = { ...plan };
    Reflect.deleteProperty(legacyPlan, 'reviews');
    Reflect.deleteProperty(legacyPlan, 'participantBreakdown');
    Reflect.deleteProperty(legacyPlan, 'weather');
    Reflect.deleteProperty(legacyPlan, 'temperatureC');
    Reflect.deleteProperty(legacyPlan, 'wind');
    const [savedDrill] = plan.drills;
    const legacyDrill: Record<string, unknown> = { ...savedDrill };
    for (const field of [
      'participants',
      'courtSize',
      'equipment',
      'organization',
      'content',
      'rules',
      'coachingPoints',
      'progression',
      'simplification',
      'diagramNotes',
    ]) {
      Reflect.deleteProperty(legacyDrill, field);
    }
    legacyPlan.drills = [legacyDrill];
    window.localStorage.setItem(
      'footplan.plans.v1',
      JSON.stringify([legacyPlan]),
    );

    const loadedPlan = loadPlans()[0];
    expect(loadedPlan?.reviews).toEqual([]);
    expect(loadedPlan?.participantBreakdown).toBe('');
    expect(loadedPlan?.weather).toBe('');
    expect(loadedPlan?.temperatureC).toBeNull();
    expect(loadedPlan?.drills[0]?.coachingPoints).toBe('');
  });
});
