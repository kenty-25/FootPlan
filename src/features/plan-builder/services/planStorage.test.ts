import { beforeEach, describe, expect, it } from 'vitest';
import { createBlankPlan } from '../planUtils';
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
});
