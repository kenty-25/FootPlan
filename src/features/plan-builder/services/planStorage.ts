import {
  planSchema,
  storedPlansSchema,
  type Plan,
} from '../types';

const storageKey = 'footplan.plans.v1';

function readStorageValue(): string | null {
  try {
    return window.localStorage.getItem(storageKey);
  } catch (cause) {
    throw new Error(
      'このブラウザーの保存領域を利用できません。ブラウザー設定を確認してください。',
      { cause },
    );
  }
}

function writePlans(plans: Plan[]): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(plans));
  } catch (cause) {
    throw new Error(
      '指導案をこのブラウザーに保存できませんでした。空き容量とブラウザー設定を確認してください。',
      { cause },
    );
  }
}

export function loadPlans(): Plan[] {
  const value = readStorageValue();
  if (value === null) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(value) as unknown;
  } catch (cause) {
    throw new Error(
      '保存済みの指導案データを読み取れません。データが破損している可能性があります。',
      { cause },
    );
  }

  const result = storedPlansSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(
      '保存済みの指導案データ形式が正しくありません。データを確認してください。',
      { cause: result.error },
    );
  }

  return result.data.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function savePlan(plan: Plan): Plan[] {
  const result = planSchema.safeParse(plan);
  if (!result.success) {
    throw new Error('指導案の内容を確認してから保存してください。', {
      cause: result.error,
    });
  }

  const existingPlans = loadPlans();
  const nextPlans = [
    result.data,
    ...existingPlans.filter((existingPlan) => existingPlan.id !== result.data.id),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  writePlans(nextPlans);
  return nextPlans;
}

export function deletePlan(planId: string): Plan[] {
  const nextPlans = loadPlans().filter((plan) => plan.id !== planId);
  writePlans(nextPlans);
  return nextPlans;
}
